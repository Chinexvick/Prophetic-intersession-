/*
 * POST /api/submit   { form: "prayer"|"contact"|"testimony"|"newsletter"|"watch", ...fields, website: "" }
 * Public form endpoint. Stores the entry for the dashboard and (best effort) emails staff who handle that inbox.
 */
const { q } = require("../db");
const U = require("../util");
const mail = require("../mail");

const s = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, n);
const yes = v => !!v && !/^(0|false|no)$/i.test(String(v));

async function notify(req, perm, subject, line) {
  try {
    const rows = await q("select email from staff where status='active' and (role='super' or exists (select 1 from json_each(staff.permissions) where value = $1))", [perm]);
    const on = (await q("select value from settings where key='notify'"))[0];
    if (on && on.value === false) return;
    const link = U.adminBase(req) + "/";
    const box = (await q("select value from settings where key='inbox'"))[0];
    const extra = box && box.value && box.value[perm] ? [box.value[perm]] : [];
    const to = Array.from(new Set(rows.map(r => r.email).concat(extra))).slice(0, 10);
    await Promise.allSettled(to.map(e => mail.noticeMail(e, subject, line, link)));
  } catch (e) { /* never block a visitor on notification trouble */ }
}

module.exports = async (req, res) => {
  if (req.method !== "POST") return U.send(res, 405, { error: "POST only" });
  if (!U.sameOrigin(req)) return U.send(res, 403, { error: "Request blocked." });
  let b;
  try { b = await U.readBody(req, 40000); } catch (e) { return U.send(res, 400, { error: "Bad request" }); }
  if (b.website) return U.send(res, 200, { ok: true });          // honeypot: bots fill hidden fields
  const form = String(b.form || "");
  try {
    if (!(await U.allow(U.rkey("sub-ip", U.ipOf(req)), 12, 3600)))
      return U.send(res, 429, { error: "You have sent several messages already. Please try again later." });
    const name = s(b.name, 120);
    const email = U.cleanEmail(b.email);
    const whatsapp = s(b.whatsapp, 40);
    if (form === "prayer") {
      const request = s(b.request, 4000);
      if (!name || !request) return U.send(res, 400, { error: "Please add your name and your prayer request." });
      if (!email && !whatsapp) return U.send(res, 400, { error: "Please add an email or WhatsApp number so we can reach you." });
      await q("insert into prayer_requests(name,country,email,whatsapp,contact_pref,request,is_private) values($1,$2,$3,$4,$5,$6,$7)",
        [name, s(b.country, 80), email, whatsapp, s(b.preferred_contact, 20), request, yes(b.private)]);
      await notify(req, "prayers", "New prayer request", "A new prayer request came in from " + name + ".");
    } else if (form === "contact") {
      const message = s(b.message, 4000);
      if (!name || !message) return U.send(res, 400, { error: "Please add your name and your message." });
      if (!email && !whatsapp) return U.send(res, 400, { error: "Please add an email or WhatsApp number so we can reply." });
      await q("insert into contact_messages(name,country,email,whatsapp,topic,message) values($1,$2,$3,$4,$5,$6)",
        [name, s(b.country, 80), email, whatsapp, s(b.topic, 40) || "general", message]);
      await notify(req, "messages", "New message from the website", "A new message came in from " + name + (b.topic === "salvation" ? " (a salvation decision)." : "."));
    } else if (form === "testimony") {
      const body = s(b.testimony, 5000);
      const contact = s(b.contact, 160);
      if (!name || !body || !contact) return U.send(res, 400, { error: "Please add your name, contact and your testimony." });
      await q("insert into testimonies(name,place,contact,body,permission,anonymous) values($1,$2,$3,$4,$5,$6)",
        [name, s(b.place, 120), contact, body, yes(b.permission), yes(b.anonymous)]);
      await notify(req, "testimonies", "New testimony to review", "A new testimony from " + name + " is waiting for review.");
    } else if (form === "newsletter") {
      if (!name || !email) return U.send(res, 400, { error: "Please add your name and a valid email address." });
      await q("insert into subscribers(name,country,email) values($1,$2,$3) on conflict (lower(email)) where email <> '' do update set name=excluded.name, status='active'",
        [name, s(b.country, 80), email]);
    } else if (form === "watch") {
      const contact = s(b.contact, 160);
      if (!name || !contact) return U.send(res, 400, { error: "Please add your name and how to reach you." });
      const isMail = U.cleanEmail(contact);
      await q("insert into contact_messages(name,email,whatsapp,topic,message) values($1,$2,$3,'watch','Watch sign-up. Preferred hour: ' || $4)",
        [name, isMail, isMail ? "" : contact.slice(0, 40), s(b.hour, 80)]);
      await notify(req, "messages", "New watch sign-up", name + " signed up to take a watch on the altar.");
    } else {
      return U.send(res, 400, { error: "Unknown form" });
    }
    return U.send(res, 200, { ok: true });
  } catch (e) {
    console.error("submit error", e.message);
    return U.send(res, 500, { error: "We could not save that just now. Please try again, or reach us on WhatsApp." });
  }
};
