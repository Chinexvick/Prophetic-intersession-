/* D1 (Cloudflare SQLite) client. Keeps the q(text, params) shape the handlers use. */
const BOOLS = new Set(["published", "is_private", "permission", "anonymous", "featured", "used"]);
function d1() {
  const e = globalThis.__PI_ENV;
  if (!e || !e.DB) throw new Error("DB binding is not set");
  return e.DB;
}
function prep(text, params) {
  const now = new Date().toISOString();
  const sql = String(text)
    .replace(/::(int|text|jsonb)\b/g, "")
    .replace(/\bnow\(\)/gi, "'" + now + "'")
    .replace(/\$(\d+)/g, "?$1");
  const p = (params || []).map(v => v === true ? 1 : v === false ? 0 : Array.isArray(v) ? JSON.stringify(v) : v === undefined ? null : v);
  return d1().prepare(sql).bind(...p);
}
function fix(rows) {
  return (rows || []).map(r => {
    const o = {};
    for (const k in r) {
      let v = r[k];
      if (BOOLS.has(k) && (v === 0 || v === 1)) v = v === 1;
      else if ((k === "permissions" || k === "value") && typeof v === "string") { try { v = JSON.parse(v); } catch (e) { /* keep text */ } }
      o[k] = v;
    }
    return o;
  });
}
async function q(text, params) {
  const r = await prep(text, params).all();
  return fix(r.results);
}
async function batch(list) {
  const rs = await d1().batch(list.map(x => prep(x[0], x[1])));
  return rs.map(r => fix(r.results));
}
module.exports = { q, batch };
