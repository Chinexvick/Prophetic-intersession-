/*
 * POST /api/admin   { r: <resource>, a: <action>, ... }       (signed-in staff only)
 * Every resource is tied to a permission; the super admin has all of them.
 */
const { q, batch } = require("../db");
const U = require("../util");
const mail = require("../mail");

const T = (s, n) => String(s == null ? "" : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, n);
const B = v => v === true || v === "true" || v === 1;
const ok = (res, o) => U.send(res, 200, o || { ok: true });
const fail = (res, code, m) => U.send(res, code, { error: m });

/* what each resource may read, create and change */
const RES = {
  prayers: { table: "prayer_requests", perm: "prayers", by: "handled_by", status: ["new", "praying", "followup", "answered", "archived"],
    search: ["name", "request", "email", "country"], edit: ["status", "notes"], order: "created_at desc" },
  messages: { table: "contact_messages", perm: "messages", by: "handled_by", status: ["new", "replied", "archived"],
    search: ["name", "message", "email", "topic"], edit: ["status", "notes"], order: "created_at desc" },
  subscribers: { table: "subscribers", perm: "newsletter", status: ["active", "unsubscribed"],
    search: ["name", "email", "country"], edit: ["status", "name", "email", "whatsapp", "country"], order: "created_at desc",
    create: { name: v => T(v, 120), email: v => U.cleanEmail(v), whatsapp: v => T(v, 40), country: v => T(v, 80) }, need: ["email"] },
  testimonies: { table: "testimonies", perm: "testimonies", by: "reviewed_by", status: ["pending", "approved", "rejected"],
    search: ["name", "body", "place"], edit: ["status", "featured", "name", "place", "body", "anonymous"], order: "created_at desc",
    create: { name: v => T(v, 120), place: v => T(v, 120), body: v => T(v, 5000), contact: v => T(v, 160) }, need: ["name", "body"],
    after: { status: "approved", extra: { permission: true } } },
  events: { table: "events", perm: "events", search: ["title", "venue", "description"], order: "start_at desc",
    fields: { title: v => T(v, 160), start_at: v => new Date(v).toISOString(), end_at: v => new Date(v).toISOString(),
      date_text: v => T(v, 120), time_text: v => T(v, 160), venue: v => T(v, 120), host: v => T(v, 120), scripture: v => T(v, 120),
      flyer: v => U.safeUrl(v), description: v => T(v, 3000), link: v => U.safeUrl(v), published: B }, need: ["title", "start_at", "end_at"] },
  posts: { table: "posts", perm: "posts", search: ["title", "excerpt", "body"], order: "post_date desc, id desc",
    fields: { slug: v => T(v, 90).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, ""), title: v => T(v, 200),
      post_date: v => /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? String(v) : new Date().toISOString().slice(0, 10),
      author: v => T(v, 120), category: v => T(v, 60), cover: v => U.safeUrl(v), excerpt: v => T(v, 400), body: v => T(v, 60000), published: B },
    need: ["title"] },
  gallery: { table: "gallery", perm: "gallery", search: ["caption"], order: "sort, id desc",
    fields: { url: v => U.safeUrl(v), caption: v => T(v, 200), sort: v => parseInt(v, 10) || 0, published: B }, need: ["url"] }
};

async function resource(res, s, b, R) {
  if (!U.can(s, R.perm)) return fail(res, 403, "You do not have access to this section.");
  const a = b.a;
  if (a === "list") {
    const lim = Math.min(parseInt(b.limit, 10) || 200, 500), off = Math.max(parseInt(b.offset, 10) || 0, 0);
    const where = [], params = [];
    if (b.status && R.status && R.status.indexOf(b.status) > -1) { params.push(b.status); where.push("status=$" + params.length); }
    if (b.q) { params.push("%" + T(b.q, 80).replace(/[%_\\]/g, "\\$&") + "%"); where.push("(" + R.search.map(c => c + " like $" + params.length + " escape '\\'").join(" or ") + ")"); }
    const cond = where.length ? " where " + where.join(" and ") : "";
    const rows = await q("select * from " + R.table + cond + " order by " + R.order + " limit " + lim + " offset " + off, params);
    const cnt = await q("select count(*) n from " + R.table + cond, params);
    return ok(res, { rows, total: cnt[0].n });
  }
  if (a === "update") {
    const id = parseInt(b.id, 10); if (!id) return fail(res, 400, "Missing id");
    const sets = [], params = [], src = b.data || {};
    if (R.fields) {
      for (const k in R.fields) if (k in src) { let v; try { v = R.fields[k](src[k]); } catch (e) { return fail(res, 400, "Check the " + k + " field."); }
        if (R.need && R.need.indexOf(k) > -1 && !v) return fail(res, 400, "Please fill in the " + k.replace("_", " ") + ".");
        params.push(v); sets.push(k + "=$" + params.length); }
    } else {
      for (const k of R.edit) if (k in src) {
        let v = src[k];
        if (k === "status") { if (R.status.indexOf(v) < 0) return fail(res, 400, "Unknown status"); }
        else if (k === "featured" || k === "anonymous") v = B(v);
        else if (k === "email") { v = U.cleanEmail(v); if (!v) return fail(res, 400, "Enter a valid email."); }
        else v = T(v, k === "notes" ? 4000 : k === "body" ? 5000 : 160);
        params.push(v); sets.push(k + "=$" + params.length);
      }
      if (R.by && "status" in src) { params.push(s.name || s.email); sets.push(R.by + "=$" + params.length); }
    }
    if (!sets.length) return ok(res);
    params.push(id);
    try { await q("update " + R.table + " set " + sets.join(", ") + " where id=$" + params.length, params); }
    catch (e) { if (/unique|duplicate/i.test(e.message)) return fail(res, 400, "That value is already in use."); throw e; }
    await U.log(s.email, b.r + ".update", "#" + id + " " + Object.keys(src).filter(k => k !== "body" && k !== "notes").map(k => k + "=" + T(src[k], 30)).join(" "));
    return ok(res);
  }
  if (a === "create") {
    const src = b.data || {}, cols = [], ph = [], params = [], defs = R.fields || R.create;
    if (!defs) return fail(res, 400, "Not allowed");
    if (R.table === "posts" && !T(src.slug, 90)) src.slug = src.title;   // address comes from the title
    for (const k in defs) { let v; try { v = (k === "published" && !(k in src)) ? true : defs[k](src[k]); } catch (e) { return fail(res, 400, "Check the " + k + " field."); }
      if (v === undefined) continue; params.push(v); cols.push(k); ph.push("$" + params.length); }
    for (const n of R.need || []) { const i = cols.indexOf(n); if (i < 0 || params[i] === "" || params[i] == null) return fail(res, 400, "Please fill in the " + n.replace("_", " ") + "."); }
    if (R.after) { cols.push("status"); params.push(R.after.status); ph.push("$" + params.length); cols.push("permission"); params.push(true); ph.push("$" + params.length);
      cols.push(R.by); params.push(s.name || s.email); ph.push("$" + params.length); }
    let row;
    try { row = (await q("insert into " + R.table + "(" + cols.join(",") + ") values(" + ph.join(",") + ") returning id", params))[0]; }
    catch (e) { if (/unique|duplicate/i.test(e.message)) return fail(res, 400, "That already exists (a post address or email must be unique)."); throw e; }
    await U.log(s.email, b.r + ".create", "#" + row.id + " " + T(src.title || src.name || src.email || src.caption || "", 60));
    return ok(res, { ok: true, id: row.id });
  }
  if (a === "delete") {
    const id = parseInt(b.id, 10); if (!id) return fail(res, 400, "Missing id");
    await q("delete from " + R.table + " where id=$1", [id]);
    await U.log(s.email, b.r + ".delete", "#" + id);
    return ok(res);
  }
  return fail(res, 400, "Unknown action");
}

async function staffAdmin(req, res, s, b) {
  if (s.role !== "super") return fail(res, 403, "Only the super admin can manage the team.");
  const a = b.a;
  const permList = arr => (Array.isArray(arr) ? arr : []).filter(p => U.PERMS[p]).filter((p, i, x) => x.indexOf(p) === i);
  if (a === "list") {
    const rows = await q("select id,email,name,role,permissions,status,created_at,last_login from staff order by role, created_at");
    return ok(res, { rows, perms: U.PERMS });
  }
  if (a === "create") {
    const email = U.cleanEmail(b.email); if (!email) return fail(res, 400, "Enter a valid email address.");
    const name = T(b.name, 120); if (!name) return fail(res, 400, "Please add the person's name.");
    const role = b.role === "super" ? "super" : "staff";
    if (await q("select 1 from staff where email=$1", [email]).then(r => r.length)) return fail(res, 400, "That email already has access.");
    await q("insert into staff(email,name,role,permissions,status,created_by) values($1,$2,$3,$4,'invited',$5)", [email, name, role, permList(b.permissions), s.id]);
    const link = U.adminBase(req) + "/";
    const m = await mail.inviteMail(email, name, link, s.name || "The ministry");
    await U.log(s.email, "team.create", email + " (" + role + ") " + permList(b.permissions).join(","));
    return ok(res, { ok: true, emailed: m.ok, mailError: m.ok ? undefined : m.error, link });
  }
  if (a === "update") {
    const id = String(b.id || ""); const t = (await q("select * from staff where id=$1", [id]))[0];
    if (!t) return fail(res, 404, "Not found");
    const sets = [], params = [];
    if ("name" in b) { params.push(T(b.name, 120)); sets.push("name=$" + params.length); }
    if ("permissions" in b) { params.push(permList(b.permissions)); sets.push("permissions=$" + params.length); }
    if ("role" in b && t.id !== s.id) {
      const role = b.role === "super" ? "super" : "staff";
      if (t.role === "super" && role !== "super" && (await q("select count(*) n from staff where role='super' and status<>'suspended'"))[0].n < 2)
        return fail(res, 400, "There must always be at least one super admin.");
      params.push(role); sets.push("role=$" + params.length);
    }
    if ("status" in b && t.id !== s.id && (b.status === "suspended" || b.status === "active")) {
      if (b.status === "suspended" && t.role === "super" && (await q("select count(*) n from staff where role='super' and status<>'suspended'"))[0].n < 2)
        return fail(res, 400, "There must always be at least one super admin.");
      const st = b.status === "active" && !t.password_hash ? "invited" : b.status;
      params.push(st); sets.push("status=$" + params.length);
      if (b.status === "suspended") await q("delete from sessions where staff_id=$1", [t.id]);
    }
    if (!sets.length) return ok(res);
    params.push(id);
    await q("update staff set " + sets.join(", ") + " where id=$" + params.length, params);
    await U.log(s.email, "team.update", t.email + " " + Object.keys(b).filter(k => k !== "r" && k !== "a" && k !== "id").join(","));
    return ok(res);
  }
  if (a === "resend" || a === "reset") {
    const t = (await q("select * from staff where id=$1", [String(b.id || "")]))[0];
    if (!t) return fail(res, 404, "Not found");
    if (a === "reset") { if (t.id === s.id) return fail(res, 400, "Use Change password for your own account."); await q("update staff set password_hash=null, status='invited' where id=$1", [t.id]); await q("delete from sessions where staff_id=$1", [t.id]); }
    const link = U.adminBase(req) + "/";
    const m = await mail.inviteMail(t.email, t.name, link, s.name || "The ministry");
    await U.log(s.email, "team." + a, t.email);
    return ok(res, { ok: true, emailed: m.ok, mailError: m.ok ? undefined : m.error, link });
  }
  if (a === "delete") {
    const t = (await q("select * from staff where id=$1", [String(b.id || "")]))[0];
    if (!t) return fail(res, 404, "Not found");
    if (t.id === s.id) return fail(res, 400, "You cannot remove your own access.");
    if (t.role === "super" && (await q("select count(*) n from staff where role='super' and status<>'suspended'"))[0].n < 2) return fail(res, 400, "There must always be at least one super admin.");
    await q("delete from staff where id=$1", [t.id]);
    await U.log(s.email, "team.delete", t.email);
    return ok(res);
  }
  return fail(res, 400, "Unknown action");
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return fail(res, 405, "POST only");
  if (!U.sameOrigin(req)) return fail(res, 403, "Request blocked.");
  let b;
  try { b = await U.readBody(req, 6e6); } catch (e) { return fail(res, 413, "That is too large."); }
  try {
    const s = await U.getStaff(req);
    if (!s) return fail(res, 401, "Please sign in again.");
    const r = String(b.r || "");

    if (RES[r]) return await resource(res, s, b, RES[r]);
    if (r === "staff") return await staffAdmin(req, res, s, b);

    if (r === "summary") {
      const out = {}, jobs = [];
      const add = (k, perm, sql) => { if (U.can(s, perm)) jobs.push(q(sql).then(x => { out[k] = x[0].n; })); };
      add("prayersNew", "prayers", "select count(*) n from prayer_requests where status='new'");
      add("prayersTotal", "prayers", "select count(*) n from prayer_requests");
      add("messagesNew", "messages", "select count(*) n from contact_messages where status='new'");
      add("subscribers", "newsletter", "select count(*) n from subscribers where status='active'");
      add("testimoniesPending", "testimonies", "select count(*) n from testimonies where status='pending'");
      add("eventsUpcoming", "events", "select count(*) n from events where published and end_at > now()");
      add("posts", "posts", "select count(*) n from posts where published");
      add("photos", "gallery", "select count(*) n from gallery where published");
      await Promise.all(jobs);
      return ok(res, { ok: true, counts: out });
    }
    if (r === "settings") {
      if (!U.can(s, "site")) return fail(res, 403, "You do not have access to this section.");
      if (b.a === "get") {
        const rows = await q("select key,value from settings"); const o = {}; rows.forEach(x => { o[x.key] = x.value; });
        return ok(res, { ok: true, settings: o });
      }
      if (b.a === "set") {
        const key = String(b.key || "");
        let val = b.value;
        if (key === "announcement") val = { on: B(val && val.on), text: T(val && val.text, 200), link: U.safeUrl(val && val.link) };
        else if (key === "ticker") val = (Array.isArray(val) ? val : []).map(x => T(x, 140)).filter(Boolean).slice(0, 20);
        else if (key === "notify") val = B(val);
        else if (key === "inbox") val = { prayers: U.cleanEmail(val && val.prayers), testimonies: U.cleanEmail(val && val.testimonies), messages: U.cleanEmail(val && val.messages) };
        else return fail(res, 400, "Unknown setting");
        await q("insert into settings(key,value,updated_at) values($1,$2::jsonb,now()) on conflict (key) do update set value=excluded.value, updated_at=now()", [key, JSON.stringify(val)]);
        await U.log(s.email, "settings." + key, "");
        return ok(res);
      }
    }
    if (r === "media" && b.a === "upload") {
      if (!(U.can(s, "gallery") || U.can(s, "posts") || U.can(s, "events") || U.can(s, "site"))) return fail(res, 403, "You do not have access to upload.");
      const mime = String(b.mime || "");
      if (!/^image\/(jpeg|png|webp)$/.test(mime)) return fail(res, 400, "Please choose a JPG, PNG or WebP image.");
      const data = String(b.data || "").replace(/^data:[^,]*,/, "");
      if (data.length < 100 || data.length > 1.9e6) return fail(res, 400, "That image is too large. Please choose a smaller one.");
      if (!(await U.allow(U.rkey("upl", s.id), 40, 3600))) return fail(res, 429, "Too many uploads. Try again later.");
      const row = (await q("insert into media(mime,data,size,uploaded_by) values($1, $2, $3, $4) returning id", [mime, data, Math.floor(data.length * 0.75), s.email]))[0];
      return ok(res, { ok: true, url: "/api/media?id=" + row.id });
    }
    if (r === "activity") {
      if (s.role !== "super") return fail(res, 403, "Only the super admin can see the activity log.");
      const rows = await q("select id, staff_email, action, detail, created_at from activity_log order by created_at desc limit 300");
      return ok(res, { ok: true, rows });
    }
    return fail(res, 400, "Unknown request");
  } catch (e) {
    console.error("admin error", e.message);
    return fail(res, 500, "Something went wrong. Please try again.");
  }
};
