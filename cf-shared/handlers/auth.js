/*
 * POST /api/auth   { action: ... }
 *   start   {email}                 -> {next:"password"} | {next:"code"}   (first visit: emails a code)
 *   code    {email, code, password} -> sets the password (first time or reset) and signs in
 *   login   {email, password}       -> signs in
 *   forgot  {email}                 -> emails a reset code
 *   me | logout | change {current, password}
 */
const crypto = require("node:crypto");
const { q } = require("../db");
const U = require("../util");
const mail = require("../mail");

const bad = (res, code, msg) => U.send(res, code, { error: msg });
const NO_ACCESS = "This email does not have access. Only approved ministry admins can sign in.";

/* Cloudflare Turnstile: proves the visitor is a real person before any sign-in step runs */
async function human(b, ip) {
  const secret = process.env.TURNSTILE_SECRET;
  if (!secret) return process.env.PI_DEBUG_CODES === "1";      // only test servers may run without it
  const t = String(b.ts || "");
  if (!t) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body: new URLSearchParams({ secret, response: t, remoteip: ip }) });
    const j = await r.json();
    return !!j.success;
  } catch (e) { return false; }
}

async function issueCode(email, firstTime) {
  const recent = await q("select count(*) n from login_codes where email=$1 and created_at > $2", [email, new Date(Date.now() - 900000).toISOString()]);
  if (recent[0].n >= 4) return { limited: true };
  const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
  await q("update login_codes set used=true where email=$1 and used=false", [email]);
  await q("insert into login_codes(email, code_hash, expires_at) values($1,$2,$3)", [email, U.sha(email + ":" + code), new Date(Date.now() + 900000).toISOString()]);
  const r = await mail.codeMail(email, code, firstTime);
  const out = { sent: r.ok, mailError: r.ok ? undefined : r.error };
  if (process.env.PI_DEBUG_CODES === "1") out.debugCode = code;   // test environments only
  return out;
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return bad(res, 405, "POST only");
  if (!U.sameOrigin(req)) return bad(res, 403, "Request blocked.");
  let b;
  try { b = await U.readBody(req, 20000); } catch (e) { return bad(res, 400, "Bad request"); }
  const action = String(b.action || "");
  const ip = U.ipOf(req);
  try {
    if (action === "cfg") return U.send(res, 200, { sitekey: process.env.TURNSTILE_SITEKEY || "" });
    if (action === "me") {
      const s = await U.getStaff(req);
      return U.send(res, 200, { user: s ? U.me(s) : null });
    }
    if (action === "logout") {
      const t = (req.headers.cookie || "").match(/pi_sess=([a-f0-9]+)/);
      if (t) await q("delete from sessions where token_hash=$1", [U.sha(t[1])]);
      return U.send(res, 200, { ok: true }, { "Set-Cookie": U.cookieHdr("", 0) });
    }
    if (action === "profile") {
      const s = await U.getStaff(req);
      if (!s) return bad(res, 401, "Please sign in again.");
      const name = String(b.name || "").trim().slice(0, 120);
      if (!name) return bad(res, 400, "Please enter your name.");
      await q("update staff set name=$1 where id=$2", [name, s.id]);
      return U.send(res, 200, { user: U.me({ ...s, name }) });
    }
    if (action === "change") {
      const s = await U.getStaff(req);
      if (!s) return bad(res, 401, "Please sign in again.");
      const row = (await q("select password_hash from staff where id=$1", [s.id]))[0];
      if (!(await U.checkPw(b.current, row.password_hash))) return bad(res, 400, "Your current password is not right.");
      const p = U.pwProblem(b.password); if (p) return bad(res, 400, p);
      await q("update staff set password_hash=$1 where id=$2", [await U.hashPw(b.password), s.id]);
      await U.log(s.email, "account.password", "changed own password");
      return U.send(res, 200, { ok: true });
    }

    const email = U.cleanEmail(b.email);
    if (!email) return bad(res, 400, "Enter a valid email address.");
    if (!(await human(b, ip))) return bad(res, 403, "We could not confirm you are a real person. Please refresh the page and try again.");
    if (!(await U.allow(U.rkey("auth-ip", ip), 40, 900))) return bad(res, 429, "Too many attempts. Please wait a few minutes.");
    const staff = (await q("select id, email, name, status, password_hash from staff where email=$1", [email]))[0];

    if (action === "start") {
      if (!staff || staff.status === "suspended") return bad(res, 403, NO_ACCESS);
      if (staff.status === "invited" || !staff.password_hash) {
        const r = await issueCode(email, true);
        if (r.limited) return bad(res, 429, "A code was just sent. Please check your email, or wait a few minutes.");
        return U.send(res, 200, { next: "code", sent: r.sent, mailError: r.mailError, debugCode: r.debugCode });
      }
      return U.send(res, 200, { next: "password" });
    }

    if (action === "forgot") {
      if (!staff || staff.status !== "active") return bad(res, 403, NO_ACCESS);
      const r = await issueCode(email, false);
      if (r.limited) return bad(res, 429, "A code was just sent. Please check your email, or wait a few minutes.");
      return U.send(res, 200, { ok: true, sent: r.sent, mailError: r.mailError, debugCode: r.debugCode });
    }

    if (action === "login") {
      if (!(await U.allow(U.rkey("auth-em", email), 8, 900))) return bad(res, 429, "Too many attempts for this account. Try again in 15 minutes.");
      const ok = await U.checkPw(b.password, staff && staff.status === "active" ? staff.password_hash : null);
      if (!staff || !ok) return bad(res, 401, "That email or password is not right.");
      const cookie = await U.newSession(req, staff.id);
      await q("update staff set last_login=now() where id=$1", [staff.id]);
      const full = (await q("select id,email,name,role,permissions,status from staff where id=$1", [staff.id]))[0];
      await U.log(email, "login", "");
      return U.send(res, 200, { user: U.me(full) }, { "Set-Cookie": cookie });
    }

    if (action === "code") {
      if (!(await U.allow(U.rkey("auth-code", email), 12, 900))) return bad(res, 429, "Too many attempts. Please wait and request a new code.");
      const p = U.pwProblem(b.password); if (p) return bad(res, 400, p);
      if (!staff || staff.status === "suspended") return bad(res, 400, "That code is not right or has expired.");
      const row = (await q("select id, code_hash, attempts from login_codes where email=$1 and used=false and expires_at > now() order by created_at desc limit 1", [email]))[0];
      if (!row || row.attempts >= 5) return bad(res, 400, "That code is not right or has expired. Request a new one.");
      const given = U.sha(email + ":" + String(b.code || "").replace(/\D/g, ""));
      const okc = given.length === row.code_hash.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(row.code_hash));
      if (!okc) {
        await q("update login_codes set attempts = attempts + 1 where id=$1", [row.id]);
        return bad(res, 400, "That code is not right or has expired.");
      }
      await q("update login_codes set used=true where id=$1", [row.id]);
      const nm = String(b.name || "").trim().slice(0, 120);
      await q("update staff set password_hash=$1, status='active', last_login=now(), name = case when $3 <> '' then $3 else name end where id=$2", [await U.hashPw(b.password), staff.id, nm]);
      await q("delete from sessions where staff_id=$1", [staff.id]);
      const cookie = await U.newSession(req, staff.id);
      const full = (await q("select id,email,name,role,permissions,status from staff where id=$1", [staff.id]))[0];
      await U.log(email, "account.password", "password created or reset with email code");
      return U.send(res, 200, { user: U.me(full) }, { "Set-Cookie": cookie });
    }
    return bad(res, 400, "Unknown action");
  } catch (e) {
    console.error("auth error", e.message);
    return bad(res, 500, "Something went wrong. Please try again.");
  }
};
