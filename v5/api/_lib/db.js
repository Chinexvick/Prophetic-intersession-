/* Minimal Postgres client over Neon's HTTPS SQL endpoint (no packages needed). */
function conn() {
  const u = process.env.DATABASE_URL;
  if (!u) throw new Error("DATABASE_URL is not set");
  return u;
}
async function post(body) {
  const cs = conn();
  const host = cs.match(/@([^/?]+)/)[1];
  const r = await fetch("https://" + host + "/sql", {
    method: "POST",
    headers: { "Neon-Connection-String": cs, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  const t = await r.text();
  if (!r.ok) throw new Error("db " + r.status + ": " + t.slice(0, 300));
  return JSON.parse(t);
}
function iso(v) {
  if (typeof v !== "string") return v;
  const s = v.replace(" ", "T").replace(/([+-]\d\d)$/, "$1:00");
  const d = new Date(s);
  return isNaN(d) ? v : d.toISOString();
}
function fix(res) {
  const types = {};
  (res.fields || []).forEach(f => { types[f.name] = f.dataTypeID; });
  return (res.rows || []).map(row => {
    const o = {};
    for (const k in row) {
      const v = row[k], t = types[k];
      if (v == null) o[k] = v;
      else if (t === 20) o[k] = Number(v);                 // bigint
      else if (t === 1184 || t === 1114) o[k] = iso(v);    // timestamps
      else o[k] = v;
    }
    return o;
  });
}
async function q(text, params) {
  return fix(await post({ query: text, params: params || [] }));
}
async function batch(list) {
  const r = await post({ queries: list.map(x => ({ query: x[0], params: x[1] || [] })) });
  return r.results.map(fix);
}
module.exports = { q, batch };
