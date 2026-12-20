const crypto = require("crypto");
const { q } = require("./db");

const PERMS = {
  prayers: "Prayer requests",
  messages: "Contact messages",
  newsletter: "Newsletter sign-ups",
  testimonies: "Testimonies",
  events: "Events & programs",
  posts: "Blog posts",
  gallery: "Gallery",
  site: "Site notices & settings"
};
const SESSION_HOURS = 72;

function send(res, code, obj, headers) {
  res.statusCode = code;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (headers) for (const k in headers) res.setHeader(k, headers[k]);
  res.end(JSON.stringify(obj));
}
async function readBody(req, limit) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) return req.body;
  const chunks = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > (limit || 6e6)) throw new Error("too large"); chunks.push(c); }
  const t = Buffer.concat(chunks).toString("utf8");
  if (!t) return {};
  try { return JSON.parse(t); } catch (e) { return {}; }
}
function ipOf(req) {
  return String((req.headers["x-forwarded-for"] || "").split(",")[0] || req.socket && req.socket.remoteAddress || "?").trim();
}
function sha(s) { return crypto.createHash("sha256").update(String(s)).digest("hex"); }
function rkey(prefix, v) { return prefix + ":" + sha((process.env.PI_SALT || "pi") + v).slice(0, 24); }

/* sliding rate limit: returns true if allowed */
async function allow(key, max, seconds) {
  const rows = await q(
    "with ins as (insert into rate_hits(key) values($1) returning 1) select (select count(*) from rate_hits where key=$1 and at > now() - ($2 || ' seconds')::interval) as n",
    [key, String(seconds)]
  );
  if (Math.random() < 0.02) q("delete from rate_hits where at < now() - interval '2 days'").catch(() => {});
  return (rows[0].n) <= max;  // count may include the new row or not; limit is approximate by design
}

/* ---- passwords ---- */
function scrypt(pw, salt) {
  return new Promise((ok, no) => crypto.scrypt(pw, salt, 64, { N: 16384, r: 8, p: 1 }, (e, k) => e ? no(e) : ok(k)));
}
async function hashPw(pw) {
  const salt = crypto.randomBytes(16);
  return "s1$" + salt.toString("hex") + "$" + (await scrypt(pw, salt)).toString("hex");
}
async function checkPw(pw, stored) {
  const dummy = "s1$" + "00".repeat(16) + "$" + "00".repeat(64);
  const parts = String(stored || dummy).split("$");
  const key = await scrypt(String(pw), Buffer.from(parts[1], "hex"));
  const want = Buffer.from(parts[2], "hex");
  return !!stored && want.length === key.length && crypto.timingSafeEqual(key, want);
}
function pwProblem(pw) {
  pw = String(pw || "");
  if (pw.length < 10) return "Use at least 10 characters.";
  if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) return "Include both letters and numbers.";
  if (pw.length > 200) return "That password is too long.";
  return "";
}

/* ---- sessions ---- */
function cookies(req) {
  const o = {};
  String(req.headers.cookie || "").split(/;\s*/).forEach(p => { const i = p.indexOf("="); if (i > 0) o[p.slice(0, i)] = decodeURIComponent(p.slice(i + 1)); });
  return o;
}
function cookieHdr(token, maxAge) {
  return "pi_sess=" + (token || "") + "; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=" + maxAge;
}
async function newSession(req, staffId) {
  const token = crypto.randomBytes(32).toString("hex");
  await q("insert into sessions(token_hash, staff_id, expires_at, ip) values($1,$2, now() + ($3 || ' hours')::interval, $4)",
    [sha(token), staffId, String(SESSION_HOURS), ipOf(req).slice(0, 60)]);
  return cookieHdr(token, SESSION_HOURS * 3600);
}
async function getStaff(req) {
  const t = cookies(req).pi_sess;
  if (!t) return null;
  const r = await q(
    "select s.id, s.email, s.name, s.role, s.permissions, s.status from sessions x join staff s on s.id = x.staff_id where x.token_hash=$1 and x.expires_at > now() and s.status='active'",
    [sha(t)]);
  return r[0] || null;
}
function can(staff, perm) { return !!staff && (staff.role === "super" || (staff.permissions || []).indexOf(perm) > -1); }
function me(staff) {
  return { id: staff.id, email: staff.email, name: staff.name, role: staff.role,
    permissions: staff.role === "super" ? Object.keys(PERMS) : staff.permissions };
}
/* state-changing requests must come from our own pages */
function sameOrigin(req) {
  if (req.headers["x-pi"] !== "1") return false;
  const o = req.headers.origin;
  if (o) { try { if (new URL(o).host !== req.headers.host) return false; } catch (e) { return false; } }
  return true;
}
async function log(email, action, detail) {
  try { await q("insert into activity_log(staff_email, action, detail) values($1,$2,$3)", [email || "", action, String(detail || "").slice(0, 300)]); } catch (e) {}
}
function cleanEmail(e) { e = String(e || "").trim().toLowerCase(); return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 160 ? e : ""; }
function safeUrl(u) {
  u = String(u || "").trim();
  if (!u) return "";
  if (/^(https?:\/\/|\/|assets\/|\.\/)/i.test(u)) return u.slice(0, 600);
  return "";
}
function siteBase(req) {
  const h = req.headers["x-forwarded-host"] || req.headers.host || "propheticintercession.org";
  return (/localhost|127\.0\.0\.1/.test(h) ? "http://" : "https://") + h;
}
function adminBase(req) {
  if (process.env.ADMIN_URL) return String(process.env.ADMIN_URL).replace(/\/+$/, "");
  const h = (req && (req.headers["x-forwarded-host"] || req.headers.host)) || "";
  if (/localhost|127\.0\.0\.1/.test(h)) return "http://" + h;
  return "https://admin.propheticintercession.org";
}
module.exports = { adminBase, PERMS, send, readBody, ipOf, sha, rkey, allow, hashPw, checkPw, pwProblem, newSession, cookieHdr,
  getStaff, can, me, sameOrigin, log, cleanEmail, safeUrl, siteBase, SESSION_HOURS };
