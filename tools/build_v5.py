"""Generates Version E (centred hero over a full-bleed background slider) — otherwise Version D (group feedback: hero slider, ticker moved up, salvation call-out,
gold & burnt-orange palette) of the Prophetic Intercession site into v4/.
Based on Version C.
Section structure modelled on a large ministry homepage (announcement bar, mega nav,
globe hero with stats, quick actions, marquee, gatherings, featured series with day
tabs, spotlight, convener, numbered mandate, partner, projects, connect grid,
salvation steps, channels promo, final CTA). Own design: v3.css + app3.js.
Content/data scripts are shared with Versions A and B."""
import pathlib
import re
ROOT = pathlib.Path(__file__).resolve().parent.parent / "v5"

S = lambda d, extra="": f'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"{extra}>{d}</svg>'
IC = {
 "play": S('<circle cx="12" cy="12" r="10"/><path d="M10 8l6 4-6 4z"/>'),
 "heart": S('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'),
 "hands": S('<path d="M12 21s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 11c0 5.6-7 10-7 10z"/><path d="M12 8v6M9 11h6"/>'),
 "chat": S('<path d="M21 12a8 8 0 0 1-11.8 7L4 20l1.1-4.6A8 8 0 1 1 21 12z"/>'),
 "pin": S('<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>'),
 "user": S('<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'),
 "cal": S('<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'),
 "clock": S('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
 "flame": S('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
 "book": S('<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/>'),
 "eye": S('<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>'),
 "globe": S('<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>'),
 "shield": S('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>'),
 "sword": S('<path d="M14.5 17.5 3 6V3h3l11.5 11.5M13 19l6-6M16 16l4 4M19 21l2-2"/>'),
 "spark": S('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>'),
 "users": S('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'),
 "video": S('<path d="M23 7l-7 5 7 5V7z"/><rect x="1" y="5" width="15" height="14" rx="2"/>'),
 "chev": S('<path d="M6 9l6 6 6-6"/>', ' class="chev"'),
}
WA = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.79-1.47-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.13-.27-.2-.57-.35M12.05 21.5a9.43 9.43 0 0 1-4.8-1.32l-.35-.2-3.57.93.96-3.48-.23-.36a9.4 9.4 0 0 1-1.44-5.02c0-5.2 4.24-9.44 9.45-9.44 2.52 0 4.89.99 6.67 2.77a9.37 9.37 0 0 1 2.76 6.68c0 5.21-4.24 9.44-9.44 9.44m8.04-17.48A11.3 11.3 0 0 0 12.05.7C5.78.7.68 5.8.68 12.06c0 2 .52 3.96 1.52 5.68L.58 23.7l6.1-1.6a11.36 11.36 0 0 0 5.37 1.37c6.26 0 11.36-5.1 11.36-11.37 0-3.03-1.18-5.89-3.33-8.03"/></svg>'
YT = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31 31 0 0 0 0 12a31 31 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31 31 0 0 0 24 12a31 31 0 0 0-.5-5.8zM9.6 15.6V8.4l6.2 3.6z"/></svg>'
TT = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M19.6 6.7a4.8 4.8 0 0 1-3.8-4.2V2h-3.4v13.7a2.9 2.9 0 1 1-2-2.7V9.5a6.3 6.3 0 1 0 5.4 6.2V8.8a8.2 8.2 0 0 0 4.8 1.5V6.9a4.8 4.8 0 0 1-1-.2z"/></svg>'
ZOOM = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M2 7.5A2.5 2.5 0 0 1 4.5 5h9A2.5 2.5 0 0 1 16 7.5v9a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 2 16.5zm15 2.3 4.2-2.9c.36-.25.8 0 .8.43v9.34c0 .43-.44.68-.8.43L17 14.2z"/></svg>'
MOMO = '<svg class="logo" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#ffcb05"/><ellipse cx="24" cy="24" rx="17" ry="10.5" fill="none" stroke="#00487a" stroke-width="2.6"/><text x="24" y="28.5" text-anchor="middle" font-family="Arial Black,Arial" font-weight="900" font-size="11.5" fill="#00487a">MTN</text></svg>'
ZELLE = '<svg class="logo" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#6d1ed4"/><path d="M16 15h16v4.2L21.6 30H32v4H16v-4.2L26.4 19H16z" fill="#fff"/><rect x="22.6" y="10.5" width="2.8" height="5.5" fill="#fff"/><rect x="22.6" y="32" width="2.8" height="5.5" fill="#fff"/></svg>'
BNB = '<svg class="logo" viewBox="0 0 48 48"><rect width="48" height="48" rx="12" fill="#111"/><g fill="#f0b90b"><path d="M24 11l4.2 4.2-4.2 4.2-4.2-4.2z"/><path d="M24 28.6l4.2 4.2L24 37l-4.2-4.2z"/><path d="M15.2 19.8l4.2 4.2-4.2 4.2L11 24z"/><path d="M32.8 19.8L37 24l-4.2 4.2-4.2-4.2z"/><path d="M24 19.8l4.2 4.2-4.2 4.2-4.2-4.2z"/></g></svg>'
AR = '<span class="ar">→</span>'

MENU = [
  ("index.html", "Home", None),
  (None, "Who We Are", [("about.html", "About us", "Vision, mission and mandate"), ("convener.html", "Our Convener", "Prophetic Intercessor"), ("contact.html", "Contact us", "Questions and messages")]),
  (None, "Pray", [("prayer.html", "Prayer requests", "Request, watch, Bible tracker"), ("events.html", "Programs", "Prayer stretches on Zoom"), ("channels.html", "Channels", "WhatsApp, Zoom, TikTok, YouTube")]),
  (None, "Activities", [("outreach.html", "Outreach", "Prisons, missions, orphanage"), ("activities.html", "Other Activities", "Prayer, watch and teaching")]),
  (None, "Media", [("prophetic.html", "Prophetic Watch", "Words and warnings"), ("media.html", "Sermons", "Videos and messages"), ("blog.html", "Blog", "Stories and teachings"), ("gallery.html", "Gallery", "Moments in ministry"), ("newsletter.html", "Newsletter", "Subscribe for updates")]),
  ("testimonies.html", "Testimonies", None),
]


def head(title, desc):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#140a06">
<meta property="og:type" content="website"><meta property="og:site_name" content="Prophetic Intercession"><meta property="og:url" content="https://propheticintercession.org/">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:image" content="https://propheticintercession.org/assets/img/og-share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Prophetic Intercession — Everything is by Priesthood">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{desc}"><meta name="twitter:image" content="https://propheticintercession.org/assets/img/og-share.jpg">
<link rel="icon" type="image/png" href="assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Sora:wght@500;600;700;800&family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/v3.css">
</head>'''


def header(active):
    items = []
    for href, label, sub in MENU:
        if sub is None:
            items.append(f'<li><a href="{href}"{" aria-current=page" if href == active else ""}>{label}</a></li>')
        else:
            links = "".join(f'<a href="{h}">{t}<small>{d}</small></a>' for h, t, d in sub)
            items.append(f'<li><button aria-expanded="false">{label} {IC["chev"]}</button><div class="drop">{links}</div></li>')
    items.append(f'<li class="mobile-give"><a class="btn btn-rose" href="give.html" style="justify-content:center">Give a seed</a></li>')
    return f'''<header class="hdr">
  <div class="wrap hdr-in">
    <a class="brand" href="index.html"><img src="assets/img/logo.png" alt="Prophetic Intercession logo" width="46" height="46"><span>Prophetic Intercession<small>A global interdenominational ministry</small></span></a>
    <nav aria-label="Main"><ul class="menu">{"".join(items)}</ul></nav>
    <div class="hdr-cta">
      <button class="hdr-search" type="button" aria-label="Search the site" data-search-open><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg></button>
      <a class="btn btn-line-w btn-sm btn-give" href="give.html">Give</a>
      <a class="btn btn-live btn-sm" data-link="youtube" href="media.html"><span class="dot"></span><span class="t">Watch Live</span></a>
      <button class="burger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
    </div>
  </div>
</header>'''


FINAL = f'''<section class="final">
  <div class="wrap final-in">
    <h2>There is a place for you <span class="hl">on the altar.</span></h2>
    <div class="final-btns"><a class="btn btn-whatsapp" data-link="whatsapp" href="channels.html">{WA} Join the prayer group</a><a class="btn btn-line-w" href="prayer.html">Send a prayer request</a></div>
  </div>
</section>
<footer class="foot">
  <div class="wrap">
    <div class="foot-grid">
      <div><img src="assets/img/logo.png" alt="" width="64" height="64" style="border-radius:50%;box-shadow:0 0 0 2px var(--gold)"><p style="margin:16px 0 0;max-width:32ch">The official website of Prophetic Intercession — raising a tribe, birthing revival, transforming nations.</p>
        <div class="socials"><a data-link="whatsapp" href="channels.html" aria-label="WhatsApp">{WA}</a><a data-link="youtube" href="channels.html" aria-label="YouTube">{YT}</a><a data-link="tiktok" href="channels.html" aria-label="TikTok">{TT}</a></div></div>
      <div><h4>Who we are</h4><ul><li><a href="about.html">About us</a></li><li><a href="convener.html">Our Convener</a></li><li><a href="about.html#mandate">Sevenfold mandate</a></li><li><a href="contact.html">Contact us</a></li></ul></div>
      <div><h4>Pray</h4><ul><li><a href="prayer.html">Prayer requests</a></li><li><a href="prayer.html#watch">24/7 watch</a></li><li><a href="events.html">Programs</a></li><li><a href="salvation.html">Give your life to Christ</a></li></ul></div>
      <div><h4>Media</h4><ul><li><a href="prophetic.html">Prophetic Watch</a></li><li><a href="media.html">Sermons</a></li><li><a href="blog.html">Blog</a></li><li><a href="gallery.html">Gallery</a></li><li><a href="newsletter.html">Newsletter</a></li><li><a href="testimonies.html">Testimonies</a></li></ul></div>
      <div><h4>Give &amp; serve</h4><ul><li><a href="give.html">Give online</a></li><li><a href="outreach.html">Outreach</a></li><li><a href="activities.html">Other Activities</a></li><li><a href="outreach.html#orphanage">The orphanage</a></li><li><a href="give.html#crypto">BNB / USDT</a></li></ul></div>
    </div>
    <div class="foot-bottom"><span>© <span data-year>2026</span> Prophetic Intercession. All rights reserved.</span><span>“I will stand upon my watch” — Habakkuk 2:1</span></div>
  </div>
</footer>'''


def page(fname, title, desc, body, scripts=""):
    html = (head(title, desc) + "\n<body>\n" + header(fname) + "\n<main>\n" + body.strip() + "\n</main>\n" + FINAL + "\n" +
            '<script src="/api/content?js=1"></script>\n' + scripts +
            '<script src="assets/js/content.js"></script>\n<script src="assets/js/engine.js"></script>\n<script src="assets/js/app3.js"></script>\n</body>\n</html>\n')
    # hidden spam-trap field: people never see it, bots fill it in
    html = re.sub(r'(<form[^>]*data-mail-form[^>]*>)', r'\1<div class="hp" aria-hidden="true"><label>Leave this empty<input name="website" tabindex="-1" autocomplete="off"></label></div>', html)
    (ROOT / fname).write_text(html)


def phero(crumb, title, lede, img="gallery/g05.jpg"):
    return f'''<section class="phero"><div class="rings"></div><div class="wrap phero-in">
  <div><div class="crumbs"><a href="index.html">Home</a> / {crumb}</div><h1>{title}</h1><p class="lede">{lede}</p></div>
  <div class="phero-img"><img src="assets/img/{img}" alt=""></div>
</div></section>'''


def card(icon, h, p, refs=""):
    return f'<div class="card rv"><div class="qicon">{IC[icon]}</div><h3>{h}</h3><p>{p}</p>{f"<small class=refs>{refs}</small>" if refs else ""}</div>'


MANDATE = [
 ("Raising a Prophetic and Intercessory Generation", "To raise, disciple and equip a consecrated people who understand the ministry of prayer, develop intimacy with God, discern His voice and faithfully stand in the gap for individuals, families, communities and nations.", "Ezekiel 22:30 · 1 Timothy 2:1–4 · Isaiah 62:6–7"),
 ("Birthing and Sustaining Genuine Revival", "To become a spiritual catalyst for revival through persistent intercession, consecration, repentance and the stirring of spiritual hunger, raising people who will contend for a fresh move of God in the Church and across the nations.", "Habakkuk 3:2 · Acts 2:1–4 · Joel 2:28–29 · 2 Chronicles 7:14"),
 ("Awakening Gifts, Callings and Spiritual Destinies", "To create an atmosphere of spiritual growth, impartation, discipleship and prophetic activation where believers discover, develop and deploy their God-given gifts, callings and assignments for kingdom advancement.", "2 Timothy 1:6 · 1 Timothy 4:14 · Ephesians 4:11–13 · Romans 12:6–8"),
 ("Demonstrating the Supernatural Reality of the Risen Christ", "To cultivate a community that believes, pursues and demonstrates the supernatural ministry of the Holy Spirit through the gifts of the Spirit, divine healing, miracles, signs and wonders, bringing glory to Jesus Christ.", "Mark 16:17–20 · Acts 4:29–33 · Hebrews 2:3–4 · 1 Corinthians 2:4–5"),
 ("Reaching Out to the Lost Through Evangelism", "To labour in intercession for the salvation of the lost and translate this burden into intentional evangelism that brings people into the knowledge of Jesus Christ.", "Romans 10:1 · 2 Corinthians 5:18–20 · 2 Corinthians 4:3 · Matthew 28:19–20"),
 ("A Global Network of Prayer and Spiritual Collaboration", "To unite believers, prayer movements, churches and ministries across denominations, cultures and nations into a global fellowship of intercessors, fostering corporate prayer, prophetic accountability and kingdom partnerships.", "John 17:20–23 · Acts 1:14 · Matthew 18:19–20 · Ephesians 4:3–6"),
 ("The Compassion of Christ Through Social Impact", "To translate spiritual convictions into tangible expressions of Christ’s love by reaching the vulnerable, helping the helpless, supporting disadvantaged communities and initiating humanitarian projects that restore dignity.", "Isaiah 58:6–12 · James 1:27 · Matthew 25:35–40 · Acts 10:38"),
]
def mandate_block():
    btns = "".join(f'<li><button data-n="{i+1}" data-title="{t}" data-text="{d}" data-refs="{r}"><span class="n">0{i+1}</span><span>{t}</span><span class="ar">→</span></button></li>' for i, (t, d, r) in enumerate(MANDATE))
    return f'<div class="mandate" data-mandate><ul class="m-list">{btns}</ul><div class="m-card" aria-live="polite"></div></div>'

SERIES = [("1", "twKSkp44n1Q", "Stop the Hiding! — Breakthrough Prayer"), ("2", "4N7R-Z93dRU", "God Remember Me!"), ("3", "FBAZBpvZKCg", "Stop the Delay! Uprooting Stagnation"), ("4", "6YOUQzOrtgA", "Favor and Visibility"), ("5", "FY3Egdh5RiY", "Grand Finale Breakthrough")]

STEPS = [("Acknowledge that you need God", "We have all sinned and fallen short of His glory — no one is saved by their own effort.", "Romans 3:23"),
         ("Turn from sin to God", "Repent, and turn to God, that your sins may be blotted out.", "Acts 3:19"),
         ("Believe in Jesus Christ", "Believe in your heart that God raised Jesus from the dead, and confess Him as Lord.", "Romans 10:9–10"),
         ("Receive Him as your Lord", "To all who receive Him, He gives the right to become children of God.", "John 1:12"),
         ("Walk with Him daily", "Grow through prayer and His Word — and don’t walk alone: join a Bible-believing church and a prayer family.", "Hebrews 10:25")]

# ================================ HOME ================================
quick = [("#ff0033", YT, "Watch &amp; pray live", "Prayer sessions, prophetic words and teachings on YouTube.", "Watch live", 'data-link="youtube" href="media.html"'),
         ("var(--gold)", IC["heart"], "Give online", "Sow into the ministry through MTN MoMo, Zelle or crypto.", "Give now", 'href="give.html"'),
         ("var(--rose)", IC["hands"], "Send a prayer request", "Our intercessors carry every request before the Lord.", "Request prayer", 'href="prayer.html"'),
         ("#25d366", WA, "Join the prayer group", "Fliers, alerts and Zoom links are shared first on WhatsApp.", "Join now", 'data-link="whatsapp" href="channels.html"')]
quick_html = "".join(f'<a class="qcard rv" style="--d:{i*.06}s" {attrs}><span class="qicon" style="background:{bg}">{ic}</span><h3>{h}</h3><p>{p}</p><span class="link-ar">{cta} →</span></a>' for i, (bg, ic, h, p, cta, attrs) in enumerate(quick))
strip_words = ["Prophetic Watch", "24 Hours Prayer Stretch", "Raising a Tribe", "Birthing Revival", "Transforming Nations", "Prison Outreach", "Everything is by Priesthood", "Upon the Watch"]
strip = '<div class="strip" aria-hidden="true"><div class="strip-track">' + "".join(f"<span>{w}</span>" for w in strip_words * 2) + "</div></div>"
days = "".join(f'<button class="day-tab" role="tab" data-n="{n}" data-yt="{y}" data-title="{t}"><small>Day</small><strong>{n}</strong></button>' for n, y, t in SERIES)
steps = "".join(f'<li><div><h4>{h}</h4><p>{p}</p></div><span class="ref">{r}</span></li>' for h, p, r in STEPS)


SLIDES = [
 ("gallery/g17.jpg", "Everything is by Priesthood", 'Everything is<span>by Priesthood</span>',
  "“But ye are a chosen generation, a royal priesthood, an holy nation.”", "1 Peter 2:9",
  ('Join the call', 'data-link="whatsapp" href="channels.html"')),
 ("gallery/g03.jpg", "24 Hours Prayer Stretch", '24 Hours<span>Prayer Stretch</span>',
  "Intercessors from Africa to North America on Zoom. 6PM WAT · 11AM CST · 12 noon EST.", "Isaiah 62:6",
  ('See the next stretch', 'href="events.html"')),
 ("gallery/g20.jpg", "Prophetic Watch", 'Prophetic<span>Watch</span>',
  "Words and warnings, published, prayed over and watched until they come to pass.", "Habakkuk 2:1",
  ('Read the watch', 'href="prophetic.html"')),
 ("prison-outreach.jpg", "Prison Outreach", 'Prison Outreach<span>Douala, Cameroon</span>',
  "What we receive on our knees, we carry into the world. Hope and practical care behind the walls.", "Matthew 25:36",
  ('See the outreach', 'href="outreach.html"')),
]
POS = {"gallery/g17.jpg": "center 16%", "gallery/g03.jpg": "center 20%", "gallery/g20.jpg": "center 28%", "prison-outreach.jpg": "center 45%"}
def _slide(i, s):
    img, tab, title, sub, ref, (cta, attrs) = s
    tag = "h1" if i == 0 else "h2"
    return (f'<article class="hc-slide hs-slide{" is-on" if i == 0 else ""}" data-i="{i}" aria-roledescription="slide" aria-label="{i+1} of {len(SLIDES)}: {tab}"' + ("" if i == 0 else ' aria-hidden="true"') + '>'
            f'<div class="hc-bg"><img src="assets/img/{img}" alt="" style="object-position:{POS.get(img, "center 40%")}"{" fetchpriority=high" if i == 0 else " loading=lazy"}></div>'
            f'<div class="wrap hc-in"><p class="hc-pre"><span></span>Prophetic Intercession<span></span></p>'
            f'<{tag} class="hc-title">{title}</{tag}><p class="hc-sub">{sub}</p><p class="hc-ref">{ref}</p>'
            f'<div class="hc-ctas"><a class="btn btn-rose" {attrs}>{cta} {AR}</a><a class="btn btn-line-w" data-link="youtube" href="media.html">Watch live</a></div></div></article>')
slides_html = "".join(_slide(i, s) for i, s in enumerate(SLIDES))
tabs_html = "".join(f'<button class="hs-tab{" is-on" if i == 0 else ""}" data-go="{i}" aria-label="Show slide {i+1}: {s[1]}"><b>{i+1:02d}</b><span>{s[1]}</span><i></i></button>' for i, s in enumerate(SLIDES))
home = f'''
<section class="hs hc" aria-roledescription="carousel" aria-label="Highlights" data-hs>
  <div class="hs-track">{slides_html}</div>
  <button class="hs-arrow prev" aria-label="Previous slide">‹</button>
  <button class="hs-arrow next" aria-label="Next slide">›</button>
  <div class="hc-nav"><div class="hs-tabs hc-tabs">{tabs_html}</div></div>
</section>
{strip}
<section class="statband night"><div class="wrap">
  <div class="stats">
    <div class="stat"><strong><span data-count="7">7</span>K+</strong><span>YouTube family</span></div>
    <div class="stat"><strong><span data-count="225">225</span>+</strong><span>Prayer sessions &amp; teachings online</span></div>
    <div class="stat"><strong><span data-count="24">24</span>hr</strong><span>Prayer stretches on Zoom</span></div>
  </div>
</div></section>

<section class="quick snow"><div class="wrap quick-grid">{quick_html}</div></section>

<section class="sec snow">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">Gatherings</span><h2 class="rv">Pray with us on Zoom</h2><p>Our prayer stretches are announced in our WhatsApp group with the flier and joining link. Times are in WAT — 6PM WAT is 11AM CST and 12 noon EST.</p></div><a class="link-ar" href="events.html">All events →</a></div>
    <div class="gather">
      <article class="gcard soon rv"><div class="gcard-img"><span class="badge upcoming">Upcoming</span><div class="big">Next prayer<br>gathering</div></div>
        <div class="gcard-body"><span class="gdate">Announcing soon</span><h3>The next prayer stretch</h3><p class="gtheme">The flier and Zoom link are released first in our WhatsApp prayer group.</p>
        <div class="chips"><span class="chip">{IC["video"]} Zoom</span><span class="chip">{IC["globe"]} Join from any nation</span></div>
        <div class="gcard-actions"><a class="btn btn-whatsapp btn-sm" data-link="whatsapp" href="channels.html">{WA} Get the flier first</a></div></div></article>
      <article class="gcard rv" style="--d:.08s"><div class="gcard-img"><img src="assets/img/gallery/g08.jpg" alt="Prophetic Intercessor in fervent prayer"><span class="badge past">Recent</span></div>
        <div class="gcard-body"><span class="gdate">13th – 14th November 2026</span><h3>24 Hours Prayer Stretch</h3><p class="gtheme">Theme: <b>Revive Us Again</b> · Psalm 85:6</p>
        <div class="chips"><span class="chip">{IC["video"]} Zoom</span><span class="chip">{IC["user"]} Hosted by Prophetic Intercessor</span><span class="chip">{IC["clock"]} 6PM WAT kick-off</span></div>
        <div class="gcard-actions"><a class="btn btn-night btn-sm" href="blog-post.html?p=24-hours-prayer-stretch">Read the recap {AR}</a><a class="link-ar" href="events.html">Event details →</a></div></div></article>
    </div>
  </div>
</section>

<section class="sec" style="padding-top:20px">
  <div class="wrap">
    <div class="series rv" data-series>
      <div class="series-top">
        <div>
          <span class="kicker">Featured prayer series</span>
          <div class="series-title">My Glory <span class="hl">Must Manifest</span></div>
          <div class="series-meta">
            <p>{IC["user"]}<span>Led by <b>Prophetic Intercessor</b>, convener of Prophetic Intercession</span></p>
            <p>{IC["cal"]}<span>Five nights of live breakthrough prayer — every session is on YouTube</span></p>
          </div>
          <div class="series-via">Missed it live? Pray along any time:<div class="row"><a class="btn btn-yt btn-sm" data-link="youtube" href="media.html">{YT} YouTube</a><a class="btn btn-line btn-sm" href="media.html">All videos</a></div></div>
        </div>
        <div class="series-player"></div>
      </div>
      <div class="days" role="tablist" aria-label="Series days">{days}</div>
      <div class="day-panel" aria-live="polite"></div>
    </div>
  </div>
</section>

<section class="sec night">
  <div class="wrap spot">
    <div class="spot-stack" id="spot-words"></div>
    <div class="rv">
      <span class="kicker">Prophetic Watch</span>
      <h2>Words &amp; warnings, <span class="hl">watched over</span></h2>
      <p class="muted">Every prophetic word is published, prayed over and tracked — Watching, Unfolding, Fulfilled — with a dated watch log until it comes to pass.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:24px"><a class="btn btn-rose" href="prophetic.html">Open the Prophetic Watch {AR}</a><a class="btn btn-line-w" href="prayer.html">Pray with us</a></div>
    </div>
  </div>
</section>

<section class="sec snow">
  <div class="wrap word">
    <div class="rv">
      <span class="kicker">From our Convener</span>
      <h2>Hear the Word from <span class="hl">Prophetic Intercessor</span></h2>
      <p class="muted">Prayer sessions, prophetic words and teachings — on YouTube, TikTok and in our articles. Start where you are and pray along.</p>
      <div class="word-links">
        <a data-link="youtube" href="media.html"><span><strong>Prayer sessions &amp; teachings</strong><small>YouTube · @PropheticAndIntercession</small></span><span class="ar">→</span></a>
        <a data-link="tiktok" href="channels.html"><span><strong>Live prayer &amp; short words</strong><small>TikTok · @propheticandintercession</small></span><span class="ar">→</span></a>
        <a href="prophetic.html"><span><strong>Prophetic words for this season</strong><small>The Prophetic Watch</small></span><span class="ar">→</span></a>
        <a href="blog.html"><span><strong>Stories &amp; teachings</strong><small>The blog</small></span><span class="ar">→</span></a>
      </div>
    </div>
    <div class="portrait rv" style="--d:.1s"><img src="assets/img/gallery/g18.jpg" alt="Portrait of Prophetic Intercessor"><div class="name"><strong>Prophetic Intercessor</strong><small>Convener &amp; Host, Prophetic Intercession</small></div></div>
  </div>
</section>

<section class="sec night">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">What we do</span><h2 class="rv">Our sevenfold mandate</h2><p>Seven assignments shape everything we pray for and every place we go. Choose one to read it.</p></div></div>
    {mandate_block()}
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">Giving</span><h2 class="rv">Partner with the mission</h2></div></div>
    <div class="partner">
      <div class="p-main rv"><div><h3>Give online</h3><p>Every seed fuels prayer gatherings, prison outreach, rural missions and the orphanage we are building. Give from any nation in a few taps.</p></div><div><a class="btn btn-night" href="give.html">Give now {AR}</a></div></div>
      <div class="p-side rv" style="--d:.08s"><h3>Thank you for partnering with us</h3><blockquote>May God richly reward you and enlarge your territory!<cite>1 Chronicles 4:10</cite></blockquote><a class="btn btn-line btn-sm" href="outreach.html">Where your seed goes</a></div>
      <div class="p-mini">
        <a class="rv" href="give.html#momo">{MOMO}<span><strong>MTN MoMo</strong><small>Mobile Money · Cameroon</small></span><span class="ar">→</span></a>
        <a class="rv" style="--d:.05s" href="give.html#zelle">{ZELLE}<span><strong>Zelle</strong><small>Bank transfer · USA</small></span><span class="ar">→</span></a>
        <a class="rv" style="--d:.1s" href="give.html#crypto">{BNB}<span><strong>BNB / USDT</strong><small>Crypto · BEP-20</small></span><span class="ar">→</span></a>
      </div>
    </div>
  </div>
</section>

<section class="sec snow">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">Outreach</span><h2 class="rv">Projects you can support</h2><p>What we receive on our knees, we carry into the world.</p></div><a class="link-ar" href="outreach.html">All outreach →</a></div>
    <div class="projects">
      <a class="proj-main rv" href="outreach.html#orphanage"><img src="assets/img/orphanage.jpg" alt=""><span class="badge prog">In progress</span><h3>Building an orphanage</h3><p>A safe, loving, Christ-centred home where orphaned children can be cared for, educated and raised to know they are loved.</p><span class="link-ar" style="color:#fff">Help build it →</span></a>
      <div class="proj-side">
        <a class="proj-card rv" href="outreach.html#prison"><img src="https://i.ytimg.com/vi/W36f2nty25o/mqdefault.jpg" alt=""><div><span class="badge done">Completed</span><h4>Prison outreach · Douala, Cameroon</h4><p>Prayer and the Gospel behind prison walls.</p></div></a>
        <a class="proj-card rv" style="--d:.05s" href="outreach.html#rural"><img src="assets/img/rural-missions.jpg" alt=""><div><span class="badge done">Supported</span><h4>Rural missions</h4><p>The Gospel in remote, overlooked communities.</p></div></a>
        <a class="proj-card rv" style="--d:.1s" href="outreach.html#future"><img src="assets/img/schools.jpg" alt=""><div><span class="badge future">Future vision</span><h4>Hospitals &amp; schools</h4><p>Healing and learning for the communities we serve.</p></div></a>
      </div>
    </div>
  </div>
</section>

<section class="sec night">
  <div class="wrap field">
    <div class="vframe rv"><video controls playsinline preload="metadata" poster="assets/video/outreach-care-packs.jpg"><source src="assets/video/outreach-care-packs.mp4" type="video/mp4">Your browser can’t play this video.</video></div>
    <div class="rv"><span class="kicker">From the field</span><h2>Care packs, delivered <span class="hl">in Jesus’ name</span></h2><p class="muted">Food bags, soap, toothpaste and supplies, carried by the Prophetic Intercession family to men who needed them. This is what your seed and your prayers make possible.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:22px"><a class="btn btn-rose" href="give.html">Support the next outreach {AR}</a><a class="btn btn-line-w" href="outreach.html">See all outreach</a></div></div>
  </div>
</section>

<section class="sec">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">Get involved</span><h2 class="rv">Grow, serve and stay connected</h2></div></div>
    <div class="connect rv">
      <a href="prayer.html#watch"><small>Prayer</small><strong>Take a 24/7 watch</strong><p>Pick a one-hour slot so the altar is always covered.</p><span class="link-ar">Sign up →</span></a>
      <a href="prayer.html#bible-tracker"><small>The Word</small><strong>Bible reading tracker</strong><p>Read through with us for 21 or 40 days.</p><span class="link-ar">Start reading →</span></a>
      <a href="testimonies.html"><small>Testimonies</small><strong>Share your testimony</strong><p>Tell us what God has done — it may encourage someone else.</p><span class="link-ar">Share →</span></a>
      <a href="channels.html"><small>Channels</small><strong>Pray online with us</strong><p>WhatsApp, Zoom, TikTok and YouTube.</p><span class="link-ar">See channels →</span></a>
      <a href="gallery.html"><small>Gallery</small><strong>Moments in ministry</strong><p>Prayer, worship and the preaching of the Word.</p><span class="link-ar">View gallery →</span></a>
      <a href="outreach.html"><small>Serve</small><strong>Serve in outreach</strong><p>Stand with us in prisons, rural missions and the orphanage.</p><span class="link-ar">Learn more →</span></a>
    </div>
  </div>
</section>

<section class="sec snow" style="padding-bottom:60px">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">Watch · updates automatically</span><h2 class="rv">Latest on YouTube</h2></div><a class="link-ar" href="media.html">All videos →</a></div>
    <div class="media-grid" id="latest-videos"></div>
  </div>
</section>

<section class="sec" style="padding-top:60px">
  <div class="wrap">
    <div class="sec-head"><div><span class="kicker">From the blog</span><h2 class="rv">Stories &amp; teachings</h2></div><a class="link-ar" href="blog.html">All articles →</a></div>
    <div class="post-grid" id="latest-posts"></div>
  </div>
</section>

<section class="sec-gallery" style="padding:0 0 90px">
  <div class="wrap"><div class="sec-head"><div><span class="kicker">Gallery</span><h2 class="rv">Moments in ministry</h2></div><a class="link-ar" href="gallery.html">View gallery →</a></div></div>
  <div class="marquee" data-marquee></div>
</section>

<section class="yes"><div class="wrap yes-in">
  <div><h2>Ready to say yes to Jesus?</h2><p>Pray with us today. We will walk with you.</p></div>
  <a class="btn btn-white" href="salvation.html">Pray the prayer of salvation {AR}</a>
</div></section>

<section class="sec">
  <div class="wrap">
    <div class="promo rv">
      <div>
        <span class="kicker" style="color:var(--gold-soft)">Stay connected</span>
        <h2>Start every day <span class="hl-gold">in prayer</span> with us</h2>
        <p>Join our WhatsApp prayer family for fliers, prophetic words and Zoom links — and follow live prayer on TikTok and YouTube.</p>
        <div class="promo-btns"><a class="btn btn-whatsapp" data-link="whatsapp" href="channels.html">{WA} Join on WhatsApp</a><a class="btn btn-yt" data-link="youtube" href="media.html">{YT} YouTube</a><a class="btn btn-line-w" data-link="tiktok" href="channels.html">{TT} TikTok</a></div>
      </div>
      <div class="promo-photo"><img src="assets/img/gallery/g16.jpg" alt="Prophetic Intercessor preaching"></div>
    </div>
  </div>
</section>
'''
page("index.html", "Prophetic Intercession — Standing in the gap for the nations",
     "A global interdenominational ministry raising a prophetic and intercessory tribe. Pray with us on Zoom, TikTok and YouTube.",
     home, '<script src="assets/js/events.js"></script>\n<script src="assets/js/blog.js"></script>\n<')

# ================================ ABOUT ================================
PILLARS = [("flame", "Prayer & Intercession", "“We will give ourselves continually to prayer, and to the ministry of the word.”", "Acts 6:4 · Isaiah 62:6–7"),
 ("shield", "Consecration", "Living a life worthy and pleasing unto God.", "John 17:19 · Romans 12:1 · Galatians 2:20"),
 ("book", "The Word of God", "We labour in the word of God and doctrine.", "John 8:32 · Psalm 107:20"),
 ("eye", "Prophetic Awakening", "Fulfilling God’s mandate on our prophetic destinies.", "1 Samuel 3:8–11 · Joel 2:28–29"),
 ("sword", "Warfare", "Advancing the kingdom across lives and territories through warfare.", "Ephesians 6:12 · 2 Corinthians 10:3–5"),
 ("globe", "Evangelism & Kingdom Service", "Taking the gospel to the ends of the earth.", "Romans 10:14 · 2 Timothy 4:5"),
 ("spark", "Miracles & the Supernatural", "He confirmed His word with signs following.", "Mark 16:20 · 1 Corinthians 12:10 · Acts 19:11")]
about = phero("About us", "Raising a prophetic &amp; intercessory <span class='hl'>tribe</span>",
              "A global interdenominational ministry — Christ-centred, led by the Spirit of God, and given to prayer.", "gallery/g19.jpg") + f'''
<section class="sec"><div class="wrap g2">
  <div class="rv"><span class="kicker">The birth of the vision</span><h2 style="font-size:clamp(2rem,4vw,3rem)">From a burden to a global mandate</h2></div>
  <div class="rv"><p>The vision of Prophetic Intercession was birthed in the wake of 2020, out of a deep spiritual burden for prayer, revival and the emergence of a generation of prophetic intercessors.</p><p>It found full expression in <b>2023 through YouTube</b>, where people gathered for extended hours of prayer, standing in the gap for individuals, families and nations.</p><p class="muted">What began as a burden to pray for people has grown into a greater mandate: raising a global prophetic and intercessory tribe equipped to discern the heart of God, birth His purposes through prayer and become instruments of divine intervention in their generation.</p></div>
</div></section>
<section class="sec snow"><div class="wrap g2" style="align-items:stretch">
  <div class="panel rv"><span class="kicker">Our vision</span><p class="bigquote">To raise a generation of prophetic intercessors who will discern the heart of God, birth His purposes and manifest His glory across the nations.</p><small class="refs" style="color:var(--gold);font-weight:700">Habakkuk 2:1 · Isaiah 62:6–7 · Ezekiel 22:30 · Acts 2:17–18</small></div>
  <div class="panel rv"><span class="kicker">Our mission</span><p class="bigquote">To cultivate a global community of prayer, prophetic expression, spiritual awakening and kingdom intervention — equipping believers across denominations to fulfil their callings.</p></div>
</div></section>
<section class="sec night" id="mandate"><div class="wrap"><div class="sec-head"><div><span class="kicker">What we do</span><h2>Our sevenfold mandate</h2></div></div>{mandate_block()}</div></section>
<section class="sec"><div class="wrap"><div class="sec-head"><div><span class="kicker">Prophetic pillars</span><h2>Upheld by seven pillars</h2><p>Foundational conviction: <b>everything is by priesthood.</b></p></div></div><div class="g4">
{"".join(card(i, t, d, r) for i, t, d, r in PILLARS)}
<div class="card rv" style="background:var(--night);color:#fff;border:0"><span class="kicker">Our slogan</span><h3 style="font-size:1.6rem">Raising a Tribe. Birthing Revival. Transforming Nations.</h3></div>
</div></div></section>
<section class="sec night"><div class="wrap g2" style="align-items:start">
  <div class="rv"><span class="kicker">Our philosophy</span><p class="bigquote">“We are not raising people who merely know how to pray. We are raising people who know the God to whom they pray, discern the purposes of His heart, carry the burdens of His kingdom and become <span class="hl">answers to the prayers</span> they offer.”</p><p class="muted">A people upon the watch, a people consecrated to the altar.</p></div>
  <div class="panel rv"><span class="kicker">Our anthem</span><p class="anthem">We are prophetic intercessors<br>We walk in the supernatural<br>We are rising with power<br>We are rising with fire<br>We’ll cover all the earth<br><br>So we rise above every fear and limitations<br>We rise in battle, we rise in strength<br>We’ll take dominion<br><br>Like the waters we are unstoppable<br>To dispense the Lord’s glory</p></div>
</div></section>'''
page("about.html", "About — Prophetic Intercession", "Vision, mission, sevenfold mandate, pillars, philosophy and anthem.", about)

# ================================ CONVENER ================================
convener = phero("Our Convener", "Prophetic <span class='hl'>Intercessor</span>", "Convener and host of Prophetic Intercession — a woman of prayer with a prophetic burden for revival.", "gallery/g18.jpg") + f'''
<section class="sec bio-intro"><div class="wrap"><div class="bio rv">
  <div class="bio-mark" aria-hidden="true">{IC["flame"]}</div>
  <div><span class="kicker">Who she is</span>
  <p class="bio-lead">A Pastor and Prophetic Intercessor at <b>Recreation Fire and Miracles Ministries</b>, serving under the leadership of her spiritual Father, <b>Apostle Austin Idahosa</b>. Her heart is to see believers walk in spiritual authority and intimacy with God.</p>
  <p class="bio-sub">Convener and host of Prophetic Intercession — a woman of prayer with a prophetic burden for true revival through the raising of Prophetic Intercessors all over the globe.</p></div>
</div></div></section>
<section class="sec snow"><div class="wrap word">
  <div class="rv"><span class="kicker">Her story</span><h2>A burden that became a <span class="hl">movement</span></h2><p>In the wake of 2020, God birthed in her the vision of Prophetic Intercession. From 2023 she began gathering people on YouTube for extended hours of prayer, standing in the gap for individuals, families and nations.</p><p class="muted">Under her leadership the ministry has taken prayer and the Gospel into prison in Douala, supported rural missions and begun building an orphanage.</p>
    <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px"><a class="btn btn-yt" data-link="youtube" href="media.html">{YT} Watch on YouTube</a><a class="btn btn-line" href="events.html">Pray with her</a></div></div>
  <div class="portrait rv"><img src="assets/img/gallery/g15.jpg" alt="Prophetic Intercessor ministering"><div class="name"><strong>“Everything is by priesthood.”</strong><small>Her foundational conviction</small></div></div>
</div></section>
<section class="sec snow"><div class="wrap g2" style="align-items:start">
  <div class="rv"><span class="kicker">The journey</span><h2 style="font-size:clamp(2rem,4vw,3rem)">So far</h2></div>
  <ul class="tl rv"><li><strong>2020 · The vision is birthed</strong><span>A burden for prayer, revival and a generation of prophetic intercessors.</span></li><li><strong>2023 · Prayer on YouTube</strong><span>People gather online for extended hours of intercession.</span></li><li><strong>2026 · Prison outreach, Douala, Cameroon</strong><span>Prayer and the Gospel behind prison walls in Cameroon.</span></li><li><strong>2026 · 24 Hours Prayer Stretch</strong><span>A full day and night of prayer on Zoom — Psalm 85:6.</span></li><li><strong>Next · The orphanage</strong><span>A home for children who need a family.</span></li></ul>
</div></section>'''
page("convener.html", "Our Convener — Prophetic Intercession", "Meet the convener and host of Prophetic Intercession.", convener)

# ================================ PRAYER ================================
HOURS = "".join(f'<option>{h:02d}:00 – {(h + 1) % 24:02d}:00 WAT</option>' for h in range(24))
prayer = phero("Prayer", "Let us <span class='hl'>stand</span> with you", "Send a request, take a watch on the altar and pray with intercessors across the nations.", "gallery/g13.jpg") + f'''
<section class="sec"><div class="wrap g2" style="align-items:start">
  <div class="rv"><span class="kicker">Prayer request</span><h2 style="font-size:clamp(2rem,4vw,3rem)">Every request is carried to God</h2><p class="muted">“The effectual fervent prayer of a righteous man availeth much.” — James 5:16. Your request is shared only with our prayer team.</p></div>
  <div class="panel rv"><form class="form" data-mail-form data-subject="Prayer Request" data-require-one="email,whatsapp">
    <p class="req-note"><span class="req">*</span> Required &nbsp;·&nbsp; the rest is optional</p>
    <div class="row"><div><label for="n">Name <span class="req">*</span></label><input id="n" name="name" required autocomplete="name"></div><div><label for="co">Country <span class="opt">(optional)</span></label><input id="co" name="country" autocomplete="country-name"></div></div>
    <div class="row"><div><label for="em">Email <span class="opt">(email or WhatsApp)</span></label><input id="em" name="email" type="email" autocomplete="email" placeholder="you@example.com"></div><div><label for="wa">WhatsApp number <span class="opt">(email or WhatsApp)</span></label><input id="wa" name="whatsapp" type="tel" autocomplete="tel" placeholder="+237 …"></div></div>
    <div><label for="pc">Preferred way for us to reach you</label><select id="pc" name="preferred_contact"><option>Email</option><option>WhatsApp</option></select></div>
    <div><label for="r">Your prayer request <span class="req">*</span></label><textarea id="r" name="request" required></textarea></div>
    <label class="check"><input type="checkbox" name="private" value="Only intercessors may see this"> Only intercessors can see this.</label>
    <button class="btn btn-rose" type="submit">Send request {AR}</button>
    <p class="after-note"><b>What happens next:</b> your request goes to the prayer team and is carried to the Lord by our intercessors. You will receive an acknowledgement from the team through your preferred contact method above.</p></form></div>
</div></section>
<section class="sec snow"><div class="wrap"><div class="sec-head"><div><span class="kicker">Prayer features</span><h2>Keep the fire burning</h2></div></div>
<div class="g2" style="align-items:stretch">
  <div class="panel rv"><div class="focus-box" data-focus></div></div>
  <div class="panel rv" id="watch"><span class="kicker">24/7 watch sign-up</span><h3>Take a watch on the altar</h3><form class="form" data-mail-form data-subject="Watch Sign-up"><div class="row"><div><label for="wn">Name</label><input id="wn" name="name" required></div><div><label for="wc">Email or WhatsApp</label><input id="wc" name="contact" required></div></div><div><label for="wh">Preferred hour</label><select id="wh" name="hour">{HOURS}</select></div><button class="btn btn-gold" type="submit">Sign me up</button></form></div>
  <div class="panel rv" id="bible-tracker"><span class="kicker">Bible reading tracker</span><h3>Read through with us</h3><p class="muted">21 or 40 days — tap a day when you’ve read it. Saved on this device.</p><div class="plan-toggle"><button type="button" class="filter" data-plan="21">21 days</button><button type="button" class="filter" data-plan="40">40 days</button></div><div class="bar"><span></span></div><div class="pct"><span class="pct-text"></span><button type="button" class="link-btn" data-reset>Reset</button></div><div class="days"></div></div>
  <div class="panel rv" style="background:#25d366;color:#062b15;border:0"><span class="kicker" style="color:#062b15">Join the intercessors</span><h3 style="font-size:2rem">Pray with us on WhatsApp</h3><p>Fliers, prayer alerts, prophetic words and joining links — shared here first.</p><a class="btn btn-night" data-link="whatsapp" href="channels.html">{WA} Join the group</a><p style="margin-top:20px">Prayer wall <span class="soon-tag">Coming soon</span></p></div>
</div></div></section>'''
page("prayer.html", "Prayer — Prophetic Intercession", "Prayer requests, 24/7 watch sign-up, Bible tracker and the WhatsApp prayer group.", prayer)

# ================================ PROPHETIC ================================
prophetic = phero("Prophetic Watch", "Words &amp; warnings, <span class='hl'>watched over</span>", "Published, prayed over and watched until they come to pass. “Write the vision, and make it plain… though it tarry, wait for it.” — Habakkuk 2:2–3", "gallery/g20.jpg") + '''
<section class="sec"><div class="wrap"><div class="g3" style="margin-bottom:34px">
<div class="card rv"><span class="tag status st-watching">Watching</span><p style="margin-top:12px">Released — we are praying over it and watching for it.</p></div>
<div class="card rv"><span class="tag status st-unfolding">Unfolding</span><p style="margin-top:12px">We are seeing it begin to come to pass.</p></div>
<div class="card rv"><span class="tag status st-fulfilled">Fulfilled</span><p style="margin-top:12px">It has come to pass — the testimony is in the watch log.</p></div></div>
<div class="filters" id="watch-filters" role="group" aria-label="Filter words"></div><div class="watch-list" id="prophetic-words"></div></div></section>'''
page("prophetic.html", "Prophetic Watch — Prophetic Intercession", "Prophetic words and warnings, published and watched over.", prophetic)

# ================================ BLOG ================================
blog = phero("Blog", "Stories &amp; <span class='hl'>teachings</span>", "Outreach stories, event recaps, teachings and updates from the Prophetic Intercession family.", "gallery/g12.jpg") + '''
<section class="sec"><div class="wrap"><div class="blog-tools"><div class="filters" id="blog-filters" role="group" aria-label="Filter by category"></div><label class="blog-search"><span class="sr-only">Search</span><input id="blog-search" type="search" placeholder="Search articles…"></label></div><div class="post-grid" id="blog-list"></div></div></section>'''
page("blog.html", "Blog — Prophetic Intercession", "Articles, teachings and stories.", blog, '<script src="assets/js/blog.js"></script>\n')
page("blog-post.html", "Blog — Prophetic Intercession", "An article from the Prophetic Intercession blog.",
     '<article id="post" class="post"></article><section class="sec snow"><div class="wrap"><div class="sec-head"><div><span class="kicker">Keep reading</span><h2>More stories</h2></div><a class="link-ar" href="blog.html">All articles →</a></div><div class="post-grid" id="latest-posts"></div></div></section>',
     '<script src="assets/js/blog.js"></script>\n')

# ================================ MEDIA ================================
media = phero("Media", "Watch, listen &amp; <span class='hl'>pray</span>", "Prayer sessions, prophetic words and teachings — new YouTube uploads appear here automatically.", "gallery/g16.jpg") + f'''
<section class="sec"><div class="wrap">
<div class="panel rv" style="background:var(--night);color:#fff;border:0;display:flex;justify-content:space-between;align-items:center;gap:18px;flex-wrap:wrap;margin-bottom:28px;padding:22px 28px"><div><strong style="font-family:var(--h);font-size:1.3rem">Prophetic Intercession on YouTube</strong><div style="color:rgba(255,255,255,.65);font-size:.9rem">@PropheticAndIntercession</div></div><a class="btn btn-yt" data-link="youtube" href="#">{YT} Subscribe</a></div>
<div class="filters" role="group" aria-label="Filter media"><button class="filter active" data-filter="all" aria-pressed="true">All</button><button class="filter" data-filter="video" aria-pressed="false">Videos</button><button class="filter" data-filter="flyer" aria-pressed="false">Flyers</button><button class="filter" data-filter="message" aria-pressed="false">Messages</button></div>
<div class="media-grid" id="media-grid"></div></div></section>'''
page("media.html", "Media — Prophetic Intercession", "Videos, flyers and messages.", media)

# ================================ GALLERY ================================
page("gallery.html", "Gallery — Prophetic Intercession", "Photos from the ministry.",
     phero("Gallery", "Moments in <span class='hl'>ministry</span>", "Prayer, worship and the preaching of the Word.", "gallery/g02.jpg") +
     '<section class="sec"><div class="wrap"><div class="gallery-grid" id="gallery-grid"></div></div></section>')

# ================================ EVENTS ================================
page("events.html", "Programs — Prophetic Intercession", "Upcoming prayer gatherings and recent events.",
     phero("Programs", "Gather <span class='hl'>with us</span>", "Prayer stretches on Zoom and special gatherings. Announced in WAT — 6PM WAT is 11AM CST and 12 noon EST.", "gallery/g17.jpg") +
     '<section class="sec"><div class="wrap"><span class="kicker">Upcoming</span><div id="upcoming-events"></div></div></section><section class="sec snow"><div class="wrap"><span class="kicker">Recent gatherings</span><div id="past-events"></div></div></section>',
     '<script src="assets/js/events.js"></script>\n')

# ================================ OUTREACH ================================
def orow(id_, media_html, badge, title, text, items, extra=""):
    lis = "".join(f"<li>{x}</li>" for x in items)
    return f'<div class="g2 rv" id="{id_}" style="padding:44px 0;border-bottom:1px solid var(--line)"><div class="frame">{media_html}</div><div><span class="badge {badge[0]}">{badge[1]}</span><h2 style="font-size:clamp(2rem,4vw,2.8rem);margin-top:14px">{title}</h2><p>{text}</p><ul class="muted">{lis}</ul>{extra}</div></div>'
outreach = phero("Outreach", "Prayer with <span class='hl'>hands &amp; feet</span>", "What we receive on our knees, we carry into the world.", "unity-hands.jpg") + f'''
<section class="sec night" id="outreach-video"><div class="wrap field">
  <div class="vframe rv"><video controls playsinline preload="metadata" poster="assets/video/outreach-care-packs.jpg"><source src="assets/video/outreach-care-packs.mp4" type="video/mp4">Your browser can’t play this video.</video></div>
  <div class="rv"><span class="kicker">Watch the outreach</span><h2>Care packs, delivered <span class="hl">in Jesus’ name</span></h2><p class="muted">Bags of food, soap, toothpaste and supplies were packed and handed out one by one. Every pack carried a simple message: you are not forgotten by God.</p><a class="btn btn-rose" href="give.html" style="margin-top:18px">Support the next outreach {AR}</a></div>
</div></section>
<section class="sec" style="padding-top:40px"><div class="wrap">
{orow("prison", '<button class="media-thumb video" data-yt="W36f2nty25o" aria-label="Play Prison Outreach Douala-Cameroon"><img src="https://i.ytimg.com/vi/W36f2nty25o/hqdefault.jpg" alt=""><span class="play"></span></button>', ("done", "Completed · Douala"), "Prison outreach", "“I was in prison, and ye came unto me” (Matthew 25:36). In Douala, Cameroon, we took the love of Christ behind prison walls.", ["Prayer and ministry of the Word with inmates", "Hope for those who feel forgotten", "Practical care for everyday needs"])}
{orow("rural", '<img src="assets/img/rural-missions.jpg" alt="">', ("done", "Supported"), "Rural missions", "Standing with missionaries who carry the Gospel to remote, overlooked communities.", ["Support for missionaries", "Prayer covering for the mission field", "The Gospel where it is rarely heard"])}
{orow("orphanage", '<img src="assets/img/orphanage.jpg" alt="">', ("prog", "In progress"), "The orphanage", "“A father of the fatherless… God setteth the solitary in families” (Psalm 68:5–6).", ["A safe home and daily care", "Education, mentoring and discipleship", "A family built on Christ’s love"], f'<a class="btn btn-rose" href="give.html">Help build it {AR}</a>')}
</div></section>
<section class="sec snow" id="future"><div class="wrap"><div class="sec-head"><div><span class="badge future">Future vision</span><h2 style="margin-top:14px">Hospitals &amp; schools</h2><p>As God provides, we will bring healing and education to the communities we serve.</p></div></div>
<div class="g2"><div class="frame"><img src="assets/img/hospitals.jpg" alt=""></div><div class="frame"><img src="assets/img/schools.jpg" alt=""></div></div></div></section>'''
page("outreach.html", "Outreach — Prophetic Intercession", "Prison outreach, rural missions, the orphanage and the future vision.", outreach)

# ================================ CHANNELS ================================
def chan(bg, icon, title, text, btn):
    return f'<div class="card rv" style="display:flex;flex-direction:column;gap:10px"><span class="qicon" style="background:{bg};width:56px;height:56px;border-radius:16px">{icon}</span><h3 style="font-size:1.6rem;margin:0">{title}</h3><p>{text}</p><div style="margin-top:auto;padding-top:10px">{btn}</div></div>'
channels = phero("Channels", "One altar, <span class='hl'>every screen</span>", "Our prayers are online — on Zoom, TikTok and YouTube. Our prayer stretches happen on Zoom.", "gallery/g15.jpg") + f'''
<section class="sec"><div class="wrap g2" style="align-items:stretch">
{chan("#25d366", WA, "WhatsApp", "Prayer alerts, fliers, prophetic words and joining links — shared here first.", f'<a class="btn btn-whatsapp" data-link="whatsapp" href="#">{WA} Join the group</a>')}
{chan("#2d8cff", ZOOM, "Zoom", "Our prayer stretches — like the 24 Hours Prayer Stretch — happen on Zoom.", '<a class="btn btn-line" href="events.html">See events</a>')}
{chan("#111", TT, "TikTok", "Live prayer and short prophetic words · @propheticandintercession", f'<a class="btn btn-night" data-link="tiktok" href="#">{TT} Follow</a>')}
{chan("#ff0033", YT, "YouTube", "Prayer sessions, prophetic words and teachings · @PropheticAndIntercession", f'<a class="btn btn-yt" data-link="youtube" href="#">{YT} Subscribe</a>')}
</div></section>'''
page("channels.html", "Channels — Prophetic Intercession", "WhatsApp, Zoom, TikTok and YouTube.", channels)

# ================================ TESTIMONIES ================================
testimonies = phero("Testimonies", "Answered <span class='hl'>prayers</span>", "“They overcame him by the blood of the Lamb, and by the word of their testimony.” — Revelation 12:11", "vision-sunrise.jpg") + f'''
<section class="sec"><div class="wrap"><div class="testimony-grid" id="testimonies"></div></div></section>
<section class="sec snow"><div class="wrap g2" style="align-items:start">
  <div class="rv"><span class="kicker">Share yours</span><h2 style="font-size:clamp(2rem,4vw,3rem)">What has God done for you?</h2><p class="muted">Published only with your permission — anonymously if you prefer.</p></div>
  <div class="panel rv"><form class="form" data-mail-form data-subject="Testimony"><div class="row"><div><label for="tn">Name</label><input id="tn" name="name" required></div><div><label for="tp">City / Country</label><input id="tp" name="place"></div></div><div><label for="tc">Email or WhatsApp</label><input id="tc" name="contact" required></div><div><label for="tt">Your testimony</label><textarea id="tt" name="testimony" required></textarea></div><label class="check"><input type="checkbox" name="permission" value="Yes"> You may publish this on the website.</label><label class="check"><input type="checkbox" name="anonymous" value="Yes"> Please publish it anonymously.</label><button class="btn btn-rose" type="submit">Share testimony {AR}</button></form></div>
</div></section>'''
page("testimonies.html", "Testimonies — Prophetic Intercession", "Answered prayers.", testimonies)

# ================================ GIVE ================================

salvation = phero("New life", "Give your life to <span class='hl'>Christ</span>", "“If thou shalt confess with thy mouth the Lord Jesus, and shalt believe in thine heart that God hath raised him from the dead, thou shalt be saved.” — Romans 10:9", "gallery/g19.jpg") + f'''
<section class="sec night" id="steps">
  <div class="wrap steps-wrap">
    <div class="rv"><span class="kicker">New life</span><h2>Do you want to give your life to <span class="hl">Christ?</span></h2><p class="muted">Follow the steps and read the scripture behind each one. Then tell us — we would love to pray with you.</p><a class="btn btn-rose" href="contact.html?topic=salvation" style="margin-top:14px">I prayed — tell the team {AR}</a></div>
    <ol class="steps rv" style="--d:.08s">{steps}</ol>
  </div>
</section>
'''
SAL_PRAYER = f'''
<section class="sec snow" id="prayer-of-salvation"><div class="wrap salv">
  <div class="rv"><span class="kicker">Pray this with us</span><h2>The prayer of <span class="hl">salvation</span></h2><p class="muted">Pray this aloud from your heart. It is not the words that save you, but the Lord Jesus, in whom you are putting your trust.</p></div>
  <blockquote class="salv-prayer rv" style="--d:.08s"><p>Lord Jesus, I come to You today. I admit that I am a sinner and that I need You. I believe that You died on the cross for my sins and that God raised You from the dead. I turn away from my sin, and I confess You as my Lord and Saviour. Come into my heart and make me new. Thank You for forgiving me and making me a child of God. Help me to follow You every day. In Jesus’ name, Amen.</p><cite>Romans 10:9–10 · John 1:12</cite></blockquote>
  <div class="rv salv-cta"><h3>Did you just pray this prayer?</h3><p class="muted">We would love to rejoice with you, pray with you and help you take your next steps.</p><a class="btn btn-rose" href="contact.html?topic=salvation">Tell the ministry about your decision {AR}</a></div>
</div></section>'''
salvation += SAL_PRAYER
page("salvation.html", "Give your life to Christ — Prophetic Intercession", "Simple steps to receive Jesus Christ, with the scripture behind each one.", salvation)


# ================================ CONTACT / NEWSLETTER / ACTIVITIES ================================
contact = phero("Contact us", "We would love to <span class='hl'>hear from you</span>", "Have a question, a testimony, or a decision for Christ to share? Send us a message and the team will respond.", "gallery/g16.jpg") + f'''
<section class="sec"><div class="wrap g2" style="align-items:start">
  <div class="rv"><span class="kicker">Get in touch</span><h2 style="font-size:clamp(2rem,4vw,3rem)">How can we help?</h2><p class="muted">Use the form and choose what your message is about — questions about the ministry, prayer, partnership, or a decision you have made for Christ.</p>
    <div class="reach"><a class="reach-row" data-link="whatsapp" href="channels.html"><span class="qicon" style="background:#25d366">{WA}</span><div><strong>WhatsApp prayer group</strong><small>Fliers, alerts and Zoom links are shared first here.</small></div></a>
    <a class="reach-row" data-link="youtube" href="media.html"><span class="qicon" style="background:#ff0033">{YT}</span><div><strong>YouTube</strong><small>Watch prayer sessions and teachings.</small></div></a>
    <a class="reach-row" data-link="tiktok" href="channels.html"><span class="qicon" style="background:#111">{TT}</span><div><strong>TikTok</strong><small>Follow live prayer.</small></div></a></div></div>
  <div class="panel rv"><form class="form" data-mail-form data-subject="Website message" data-require-one="email,whatsapp">
    <p class="req-note"><span class="req">*</span> Required &nbsp;·&nbsp; the rest is optional</p>
    <div class="row"><div><label for="cn">Name <span class="req">*</span></label><input id="cn" name="name" required autocomplete="name"></div><div><label for="cc">Country <span class="opt">(optional)</span></label><input id="cc" name="country" autocomplete="country-name"></div></div>
    <div class="row"><div><label for="ce">Email <span class="opt">(email or WhatsApp)</span></label><input id="ce" name="email" type="email" autocomplete="email"></div><div><label for="cw">WhatsApp number <span class="opt">(email or WhatsApp)</span></label><input id="cw" name="whatsapp" type="tel" autocomplete="tel"></div></div>
    <div><label for="ct">What is this about?</label><select id="ct" name="topic"><option value="general">A question about the ministry</option><option value="salvation">I gave my life to Christ</option><option value="prayer">Prayer</option><option value="partnership">Partnership or giving</option><option value="testimony">A testimony</option><option value="other">Something else</option></select></div>
    <div><label for="cm">Your message <span class="req">*</span></label><textarea id="cm" name="message" required></textarea></div>
    <button class="btn btn-rose" type="submit">Send message {AR}</button>
    <p class="after-note">The ministry team will get back to you through the contact detail you provide.</p></form></div>
</div></section>'''
page("contact.html", "Contact us — Prophetic Intercession", "Send a question, testimony or salvation decision to the Prophetic Intercession team.", contact)

newsletter = phero("Newsletter", "Stay in the <span class='hl'>loop</span>", "Prophetic words, prayer stretch announcements and ministry updates — delivered to you.", "gallery/g19.jpg") + f'''
<section class="sec"><div class="wrap g2" style="align-items:start">
  <div class="rv"><span class="kicker">Subscribe</span><h2 style="font-size:clamp(2rem,4vw,3rem)">Never miss the next prayer stretch</h2><p class="muted">Join the mailing list and we will send you announcements, Prophetic Watch updates and new teachings. Prefer WhatsApp? Our prayer group shares everything first.</p><a class="btn btn-whatsapp" data-link="whatsapp" href="channels.html" style="margin-top:6px">{WA} Join on WhatsApp</a></div>
  <div class="panel rv"><form class="form" data-mail-form data-subject="Newsletter subscription">
    <p class="req-note"><span class="req">*</span> Required &nbsp;·&nbsp; the rest is optional</p>
    <div><label for="nn">Name <span class="req">*</span></label><input id="nn" name="name" required autocomplete="name"></div>
    <div><label for="ne">Email <span class="req">*</span></label><input id="ne" name="email" type="email" required autocomplete="email"></div>
    <div><label for="nc">Country <span class="opt">(optional)</span></label><input id="nc" name="country" autocomplete="country-name"></div>
    <button class="btn btn-rose" type="submit">Subscribe {AR}</button>
    <p class="after-note">We will only use your details to send ministry updates.</p></form></div>
</div></section>'''
page("newsletter.html", "Newsletter — Prophetic Intercession", "Subscribe to prayer announcements, Prophetic Watch updates and teachings.", newsletter)

def acard(bg, ic, h, p, cta, attrs):
    return f'<a class="qcard rv" {attrs}><span class="qicon" style="background:{bg}">{ic}</span><h3>{h}</h3><p>{p}</p><span class="link-ar">{cta} →</span></a>'
activities = phero("Other Activities", "More ways we <span class='hl'>serve &amp; pray</span>", "Beyond outreach, the ministry gathers, watches and teaches — online and across the nations.", "gallery/g03.jpg") + f'''
<section class="sec"><div class="wrap"><div class="sec-head"><div><span class="kicker">What we do</span><h2>Prayer, watch &amp; teaching</h2><p>Outreach has its own page — these are the other ways Prophetic Intercession serves.</p></div></div>
<div class="quick-grid act-grid">
{acard("var(--rose)", IC["flame"], "24 Hours Prayer Stretch", "Extended hours of intercession on Zoom with believers from Africa to North America.", "See programs", 'href="events.html"')}
{acard("var(--gold)", IC["shield"], "Prophetic Watch", "Prophetic words and warnings, published, prayed over and watched until they come to pass.", "Read the watch", 'href="prophetic.html"')}
{acard("#ff0033", YT, "Live prayer &amp; teaching", "Prayer sessions, prophetic words and teachings on YouTube and TikTok.", "Watch live", 'data-link="youtube" href="media.html"')}
{acard("#25d366", WA, "Prayer family on WhatsApp", "A global prayer family — fliers, alerts and Zoom links shared first.", "Join now", 'data-link="whatsapp" href="channels.html"')}
{acard("var(--rose-deep)", IC["hands"], "Prayer requests", "Send a request and our intercessors will carry it before the Lord.", "Request prayer", 'href="prayer.html"')}
{acard("var(--night-3)", IC["globe"], "Outreach", "Prison outreach in Douala, Cameroon, rural missions and an orphanage in progress.", "See outreach", 'href="outreach.html"')}
</div></div></section>'''
page("activities.html", "Other Activities — Prophetic Intercession", "Prayer stretches, Prophetic Watch, live teaching and more.", activities)

give = phero("Give", "Sow a <span class='hl'>seed</span>", "Choose how you’d like to give — your details appear instantly with step-by-step guidance. Thank you for partnering with us!", "giving.jpg") + f'''
<section class="sec snow"><div class="wrap"><div class="give-engine" id="give-engine" data-theme="momo">
  <div><p class="ge-step"><b>1</b> Choose a method</p><div class="ge-methods" role="tablist" aria-label="Giving methods"></div><p class="ge-trust">{IC["shield"]}<span>Always confirm the account name before sending. We will never ask for your PIN or password.</span></p></div>
  <div><p class="ge-step"><b>2</b> Send your seed</p><div class="ge-panel" aria-live="polite"></div></div>
</div></div></section>
<section class="sec"><div class="wrap"><div class="sec-head"><div><span class="kicker">Giving</span><h2>Where your seed goes</h2></div></div><div class="g4">
{card("flame", "Prayer gatherings", "Prayer stretches on Zoom and live prayer online.")}{card("hands", "Prison outreach", "Hope and practical care in Douala, Cameroon.")}{card("globe", "Rural missions", "The Gospel in remote communities.")}{card("heart", "The orphanage", "A home for children who need a family.")}
</div></div></section>'''
page("give.html", "Give — Prophetic Intercession", "Give through MTN MoMo, Zelle or BNB / USDT (BEP-20).", give,
     '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js" defer></script>\n')

print("built v5:", sorted(p.name for p in ROOT.glob("*.html")))

for old, new in (("founder.html", "convener.html"), ("connect.html", "prayer.html")):
    (ROOT / old).write_text(f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Prophetic Intercession</title><meta http-equiv="refresh" content="0; url={new}"><link rel="canonical" href="{new}"></head><body><a href="{new}">Continue</a></body></html>\n')

# ---- 20% scale-down for sizes written inline in style="" attributes ----
import re as _re
def _fmt(v):
    v = round(v, 1); return str(int(v)) if v == int(v) else str(v)
def _scale_style(m):
    st = m.group(1)
    st = _re.sub(r'clamp\([^)]*\)', lambda c: _re.sub(r'(\d*\.?\d+)vw', lambda n: _fmt(float(n.group(1)) * .8) + 'vw', c.group(0)), st)
    st = _re.sub(r'(-?\d*\.?\d+)px', lambda n: n.group(0) if abs(float(n.group(1))) <= 2 else _fmt(float(n.group(1)) * .8) + 'px', st)
    return 'style="' + st + '"'
for _f in ROOT.glob("*.html"):
    _t = _f.read_text()
    _f.write_text(_re.sub(r'style="([^"]*)"', _scale_style, _t))
print("inline styles scaled")

# ---- site search index ----
import json as _json, html as _html
_idx = []
for _f in sorted(ROOT.glob("*.html")):
    _t = _f.read_text()
    if 'http-equiv="refresh"' in _t: continue
    _title = _re.search(r"<title>(.*?)</title>", _t, _re.S).group(1).split(" — ")[0]
    _m = _re.search(r"<main>(.*?)</main>", _t, _re.S)
    _txt = _re.sub(r"<(script|style)[^>]*>.*?</\1>", " ", _m.group(1) if _m else "", flags=_re.S)
    _txt = _re.sub(r'<div class="hp".*?</div>', " ", _txt, flags=_re.S)
    _txt = _html.unescape(_re.sub(r"\s+", " ", _re.sub(r"<[^>]+>", " ", _txt))).strip()
    _idx.append({"u": _f.name, "t": _html.unescape(_title), "x": _txt[:1200]})
_blog = (ROOT / "assets/js/blog.js").read_text()
for _m in _re.finditer(r'slug:\s*"([^"]+)",\s*title:\s*"([^"]+)".*?excerpt:\s*"([^"]*)"', _blog, _re.S):
    _idx.append({"u": "blog-post.html?p=" + _m.group(1), "t": _m.group(2), "x": "Blog. " + _m.group(3)})
(ROOT / "assets/search.json").write_text(_json.dumps(_idx, ensure_ascii=False, separators=(",", ":")))
print("search index:", len(_idx))
