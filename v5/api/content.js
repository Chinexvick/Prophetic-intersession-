/*
 * GET /api/content?js=1   -> `window.PI_DYN = {...}` (loaded by every page before the site scripts)
 * GET /api/content        -> the same data as JSON
 * Only published / approved items are returned. Cached at the edge for 30s.
 */
const { q } = require("./_lib/db");

module.exports = async (req, res) => {
  let data = { events: [], posts: [], gallery: [], testimonies: [], settings: {} };
  try {
    const [ev, po, ga, te, se] = await Promise.all([
      q("select title,start_at,end_at,date_text,time_text,venue,host,scripture,flyer,description,link from events where published order by start_at"),
      q("select slug,title,post_date::text d,author,category,cover,excerpt,body from posts where published order by post_date desc, id desc limit 200"),
      q("select url,caption from gallery where published order by sort, id desc limit 400"),
      q("select name,place,body,anonymous from testimonies where status='approved' and permission order by featured desc, created_at desc limit 200"),
      q("select key,value from settings where key in ('announcement','ticker')")
    ]);
    data.events = ev.map(e => ({ title: e.title, start: e.start_at, end: e.end_at, dateText: e.date_text, timeText: e.time_text,
      venue: e.venue, host: e.host, scripture: e.scripture, flyer: e.flyer || "assets/img/gallery/g08.jpg", description: e.description, link: e.link }));
    data.posts = po.map(p => ({ slug: p.slug, title: p.title, date: p.d, author: p.author, category: p.category,
      cover: p.cover || "assets/img/gallery/g08.jpg", excerpt: p.excerpt, body: [p.body] }));
    data.gallery = ga.map(g => ({ url: g.url, caption: g.caption || "" }));
    data.testimonies = te.map(t => ({ text: t.body, name: t.anonymous ? "Anonymous" : t.name, place: t.anonymous ? "" : t.place }));
    se.forEach(r => { data.settings[r.key] = r.value; });
  } catch (e) {
    console.error("content error", e.message);
    res.statusCode = 200;
    res.setHeader("Cache-Control", "no-store");
    res.setHeader("Content-Type", req.query && req.query.js ? "application/javascript; charset=utf-8" : "application/json");
    return res.end(req.query && req.query.js ? "window.PI_DYN=null;" : "null");
  }
  res.statusCode = 200;
  // browsers always re-check; Vercel's edge keeps a 30-second copy so the database is not hit on every page view
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Vercel-CDN-Cache-Control", "s-maxage=30, stale-while-revalidate=120");
  if (req.query && req.query.js) {
    res.setHeader("Content-Type", "application/javascript; charset=utf-8");
    // "<" is escaped so content can never break out of the script
    return res.end("window.PI_DYN=" + JSON.stringify(data).replace(/</g, "\\u003c") + ";");
  }
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
};
