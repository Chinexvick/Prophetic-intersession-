/* GET /api/media?id=<uuid>  — serves an image uploaded from the dashboard. */
const { q } = require("./_lib/db");
module.exports = async (req, res) => {
  const id = String((req.query && req.query.id) || "");
  if (!/^[0-9a-f-]{36}$/.test(id)) { res.statusCode = 404; return res.end("Not found"); }
  try {
    const r = (await q("select mime, encode(data,'base64') b from media where id=$1", [id]))[0];
    if (!r) { res.statusCode = 404; return res.end("Not found"); }
    res.statusCode = 200;
    res.setHeader("Content-Type", r.mime);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
    res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    res.end(Buffer.from(r.b, "base64"));
  } catch (e) { res.statusCode = 500; res.end("Error"); }
};
