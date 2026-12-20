/* Runs the Node-style handlers (req, res) on Cloudflare Pages Functions. */
export function wrap(handler, opts) {
  const limit = (opts && opts.limit) || 6e6;
  return async function onRequest(ctx) {
    const { request, env } = ctx;
    globalThis.__PI_ENV = env;
    if (typeof process !== "undefined" && process.env) for (const k in env) if (typeof env[k] === "string") process.env[k] = env[k];
    const url = new URL(request.url);
    const headers = {};
    request.headers.forEach((v, k) => { headers[k] = v; });
    headers.host = url.host;
    headers["x-forwarded-for"] = request.headers.get("cf-connecting-ip") || headers["x-forwarded-for"] || "";
    const req = { method: request.method, headers, url: url.pathname + url.search, query: Object.fromEntries(url.searchParams), socket: {} };
    if (request.method !== "GET" && request.method !== "HEAD") {
      const text = await request.text();
      if (text.length > limit) return new Response(JSON.stringify({ error: "That is too large." }), { status: 413, headers: { "Content-Type": "application/json" } });
      try { req.body = text ? JSON.parse(text) : {}; } catch (e) { req.body = {}; }
      if (req.body === null || typeof req.body !== "object") req.body = {};
    }
    return await new Promise((resolve, reject) => {
      const h = new Headers();
      const res = {
        statusCode: 200,
        setHeader(k, v) { if (String(k).toLowerCase() === "set-cookie") h.append("Set-Cookie", v); else h.set(k, v); },
        status(c) { res.statusCode = c; return res; },
        end(chunk) { resolve(new Response(chunk == null ? null : chunk, { status: res.statusCode, headers: h })); },
        send(chunk) { res.end(chunk); },
        json(o) { h.set("Content-Type", "application/json; charset=utf-8"); res.end(JSON.stringify(o)); }
      };
      Promise.resolve(handler(req, res)).catch(reject);
    }).catch(e => new Response(JSON.stringify({ error: "Something went wrong." }), { status: 500, headers: { "Content-Type": "application/json" } }));
  };
}
