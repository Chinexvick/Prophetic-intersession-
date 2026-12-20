/* Local test server: serves v5/ and runs the /api handlers. Usage: DATABASE_URL=... PI_DEBUG_CODES=1 node tools/devserver.js 8046 */
const http = require("http"), fs = require("fs"), path = require("path"), url = require("url");
const root = path.join(__dirname, "..", process.argv[3] || "v5");
const mime = { ".html": "text/html", ".js": "application/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".mp4": "video/mp4" };
http.createServer((req, res) => {
  const u = url.parse(req.url, true);
  let p = decodeURIComponent(u.pathname);
  if (p.startsWith("/api/")) {
    const f = path.join(root, "api", p.slice(5).replace(/[^a-z0-9_.-]/gi, "") + ".js");
    if (!fs.existsSync(f)) { res.statusCode = 404; return res.end("no"); }
    req.query = u.query;
    return Promise.resolve(require(f)(req, res)).catch(e => { console.error(e); res.statusCode = 500; res.end("err"); });
  }
  if (p === "/" && !fs.existsSync(path.join(root, "index.html"))) p = "/admin/index.html";
  if (p.endsWith("/")) p += "index.html";
  let f = path.join(root, p);
  if (!f.startsWith(root)) { res.statusCode = 403; return res.end(); }
  if (fs.existsSync(f) && fs.statSync(f).isDirectory()) f = path.join(f, "index.html");
  if (!fs.existsSync(f)) { res.statusCode = 404; return res.end("404"); }
  res.setHeader("Content-Type", mime[path.extname(f)] || "application/octet-stream");
  fs.createReadStream(f).pipe(res);
}).listen(+process.argv[2] || 8046, () => console.log("dev server up"));
