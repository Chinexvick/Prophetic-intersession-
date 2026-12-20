/* Prophetic Intercession — Version C interactions */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var body = document.body;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var CONFIG = window.PI_SITE || {};
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- mobile menu + dropdowns ---------- */
  var burger = $(".burger"), menuEl = $(".menu"), hdrEl = $(".hdr");
  // the panel always starts right under the header, whether or not the announcement bar is showing
  function placeMenu() {
    if (!menuEl || !hdrEl) return;
    if (body.classList.contains("nav-open")) menuEl.style.top = Math.max(0, Math.round(hdrEl.getBoundingClientRect().bottom)) + "px";
    else menuEl.style.top = "";
  }
  if (burger) burger.addEventListener("click", function () {
    var open = body.classList.toggle("nav-open");
    burger.setAttribute("aria-expanded", String(open));
    placeMenu();
  });
  window.addEventListener("resize", placeMenu);
  $$(".menu > li > button").forEach(function (b) {
    b.addEventListener("click", function () {
      var li = b.parentNode, open = !li.classList.contains("open");
      $$(".menu > li.open").forEach(function (x) { if (x !== li) x.classList.remove("open"); });
      li.classList.toggle("open", open);
      b.setAttribute("aria-expanded", String(open));
    });
  });
  document.addEventListener("click", function (e) { if (!e.target.closest(".menu")) $$(".menu > li.open").forEach(function (x) { x.classList.remove("open"); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { body.classList.remove("nav-open"); placeMenu(); $$(".menu > li.open").forEach(function (x) { x.classList.remove("open"); }); } });

  /* ---------- reveal ---------- */
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (en) {
    en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add("in"); io.unobserve(x.target); } });
  }, { threshold: 0.12 }) : null;
  function watch(el) { if (io) io.observe(el); else el.classList.add("in"); }
  $$(".rv").forEach(watch);
  new MutationObserver(function () { $$(".rv:not(.in)").forEach(watch); }).observe(body, { childList: true, subtree: true });

  /* ---------- counting stats ---------- */
  $$("[data-count]").forEach(function (el) {
    var end = +el.getAttribute("data-count"), suf = el.getAttribute("data-suffix") || "", done = false;
    function run() {
      if (done) return; done = true;
      if (reduce) { el.textContent = end + suf; return; }
      var t0 = performance.now();
      (function step(t) {
        var p = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * e) + suf;
        if (p < 1) requestAnimationFrame(step);
      })(t0);
    }
    if (io) new IntersectionObserver(function (en, o) { if (en[0].isIntersecting) { run(); o.disconnect(); } }).observe(el); else run();
  });

  /* ---------- prayer globe (canvas) ---------- */
  window.PI_globeFallback = function () {
  var cv = $("#globe");
  if (cv && cv.getContext) {
    var ctx = cv.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), W, R;
    var pts = [], N = 900, ga = Math.PI * (3 - Math.sqrt(5));
    for (var i = 0; i < N; i++) { var y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = ga * i; pts.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
    function ll(lat, lon) { var a = lat * Math.PI / 180, o = lon * Math.PI / 180; return [Math.cos(a) * Math.cos(o), Math.sin(a), Math.cos(a) * Math.sin(o)]; }
    var hub = ll(4.05, 9.7); // Douala, Cameroon — prison outreach
    var pins = [ll(39, -98), ll(9, 8), ll(-1, 37), ll(6, -1), ll(51, 0), ll(-26, 28), ll(25, 55), ll(44, -79)];
    function size() { W = cv.clientWidth; cv.width = W * dpr; cv.height = W * dpr; R = W * 0.38; }
    size(); window.addEventListener("resize", size);
    var rot = -0.35, tilt = 0.32;
    function proj(p) {
      var x = p[0] * Math.cos(rot) - p[2] * Math.sin(rot), z = p[0] * Math.sin(rot) + p[2] * Math.cos(rot), y = p[1];
      var y2 = y * Math.cos(tilt) - z * Math.sin(tilt), z2 = y * Math.sin(tilt) + z * Math.cos(tilt);
      return [W / 2 + x * R, W / 2 - y2 * R, z2];
    }
    function arc(a, b, t) {
      var steps = 40; ctx.beginPath();
      for (var k = 0; k <= steps; k++) {
        var f = k / steps, m = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
        var len = Math.hypot(m[0], m[1], m[2]), lift = 1 + 0.22 * Math.sin(Math.PI * f);
        var q = proj([m[0] / len * lift, m[1] / len * lift, m[2] / len * lift]);
        if (k === 0) ctx.moveTo(q[0], q[1]); else ctx.lineTo(q[0], q[1]);
      }
      var g = ctx.createLinearGradient(0, 0, W, W); g.addColorStop(0, "rgba(239,91,143,.9)"); g.addColorStop(1, "rgba(217,174,85,.9)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.setLineDash([4, 6]); ctx.lineDashOffset = -t / 40; ctx.stroke(); ctx.setLineDash([]);
    }
    function frame(t) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, W);
      var glow = ctx.createRadialGradient(W / 2, W / 2, R * .2, W / 2, W / 2, R * 1.25);
      glow.addColorStop(0, "rgba(239,91,143,.16)"); glow.addColorStop(1, "rgba(239,91,143,0)");
      ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(W / 2, W / 2, R * 1.25, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,.12)"; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(W / 2, W / 2, R, 0, 7); ctx.stroke();
      for (var i = 0; i < pts.length; i++) {
        var q = proj(pts[i]); if (q[2] < -0.05) continue;
        ctx.fillStyle = "rgba(255,255,255," + (0.12 + q[2] * 0.55).toFixed(3) + ")";
        ctx.beginPath(); ctx.arc(q[0], q[1], 1.1 + q[2] * 0.9, 0, 7); ctx.fill();
      }
      pins.forEach(function (p) { var q = proj(p); if (q[2] > 0) arc(hub, p, t); });
      pins.forEach(function (p, i) {
        var q = proj(p); if (q[2] <= 0) return;
        var pulse = (t / 1400 + i * .17) % 1;
        ctx.strokeStyle = "rgba(217,174,85," + (0.6 * (1 - pulse)).toFixed(3) + ")"; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(q[0], q[1], 4 + pulse * 12, 0, 7); ctx.stroke();
        ctx.fillStyle = "#f0d595"; ctx.beginPath(); ctx.arc(q[0], q[1], 3.2, 0, 7); ctx.fill();
      });
      var h = proj(hub);
      if (h[2] > 0) {
        var pu = (t / 1100) % 1;
        ctx.strokeStyle = "rgba(239,91,143," + (0.8 * (1 - pu)).toFixed(3) + ")"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(h[0], h[1], 6 + pu * 20, 0, 7); ctx.stroke();
        ctx.fillStyle = "#ef5b8f"; ctx.beginPath(); ctx.arc(h[0], h[1], 6, 0, 7); ctx.fill();
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(h[0], h[1], 2.4, 0, 7); ctx.fill();
      }
      if (!reduce) { rot += 0.0016; requestAnimationFrame(frame); }
    }
    requestAnimationFrame(frame);
  }
  };

  /* ---------- featured series day tabs ---------- */
  var series = $("[data-series]");
  if (series) {
    var tabs = $$(".day-tab", series), player = $(".series-player", series), panel = $(".day-panel", series);
    function show(b) {
      tabs.forEach(function (x) { x.classList.toggle("active", x === b); x.setAttribute("aria-selected", String(x === b)); });
      var id = b.getAttribute("data-yt"), title = b.getAttribute("data-title"), n = b.getAttribute("data-n");
      player.innerHTML = '<button class="media-thumb video" data-yt="' + esc(id) + '" aria-label="Play ' + esc(title) + '"><img src="https://i.ytimg.com/vi/' + esc(id) + '/hqdefault.jpg" alt=""><span class="play"></span></button>';
      panel.innerHTML = '<div><span class="gdate">Day ' + esc(n) + ' · Live prayer on YouTube</span><h3>' + esc(title) + '</h3></div>' +
        '<a class="btn btn-night btn-sm" href="https://www.youtube.com/watch?v=' + esc(id) + '" target="_blank" rel="noopener">Watch on YouTube <span class="ar">→</span></a>';
    }
    tabs.forEach(function (b) { b.addEventListener("click", function () { show(b); }); });
    show(tabs[0]);
  }

  /* ---------- sevenfold mandate: list + detail card ---------- */
  var mand = $("[data-mandate]");
  if (mand) {
    var btns = $$(".m-list button", mand), card = $(".m-card", mand);
    function pick(b) {
      btns.forEach(function (x) { x.classList.toggle("active", x === b); x.setAttribute("aria-pressed", String(x === b)); });
      card.innerHTML = '<span class="pill">Mandate ' + esc(b.getAttribute("data-n")) + ' of 7</span><h3>' + esc(b.getAttribute("data-title")) + '</h3><p>' + esc(b.getAttribute("data-text")) + '</p><p class="refs">' + esc(b.getAttribute("data-refs")) + '</p><a class="btn btn-night btn-sm" href="about.html#mandate">Read the full mandate <span class="ar">→</span></a>';
      card.classList.remove("swap"); void card.offsetWidth; card.classList.add("swap");
    }
    btns.forEach(function (b) { b.addEventListener("click", function () { pick(b); }); });
    pick(btns[0]);
  }

  /* ---------- prophetic spotlight: latest 3 words ---------- */
  var spot = $("#spot-words");
  if (spot && window.PI_WORDS) {
    var ws = PI_WORDS.slice().sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); }).slice(0, 3);
    spot.innerHTML = ws.map(function (w) {
      var img = w.youtube ? "https://i.ytimg.com/vi/" + w.youtube + "/mqdefault.jpg" : (w.image || "assets/img/gallery/g05-sm.jpg");
      return '<a class="spot-card rv in" href="prophetic.html"><img src="' + esc(img) + '" alt="" loading="lazy"><div><span class="tag ' + (w.kind === "warning" ? "warn" : "kind") + '">' + (w.kind === "warning" ? "Warning" : "Prophetic word") + '</span> <span class="tag status st-' + esc(w.status || "watching") + '">' + esc((w.status || "watching").replace(/^./, function (c) { return c.toUpperCase(); })) + '</span><h4>' + esc(w.title) + '</h4></div></a>';
    }).join("");
  }

  /* ---------- toast, copy, forms ---------- */
  var toastEl;
  function toast(msg) {
    if (!toastEl) { toastEl = document.createElement("div"); toastEl.className = "toast"; toastEl.setAttribute("role", "status"); body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add("show");
    clearTimeout(toastEl._t); toastEl._t = setTimeout(function () { toastEl.classList.remove("show"); }, 2600);
  }
  window.PI_toast = toast;
  document.addEventListener("click", function (e) {
    var btn = e.target.closest("[data-copy]");
    if (!btn || btn.closest(".ge-panel")) return;
    var text = btn.getAttribute("data-copy");
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(function () { toast("Copied"); });
    else toast(text);
  });
  /* forms save straight to the ministry dashboard (see /api/submit) */
  var KIND = { "Prayer Request": "prayer", "Website message": "contact", "Testimony": "testimony", "Newsletter subscription": "newsletter", "Watch Sign-up": "watch" };
  var THANKS = {
    prayer: ["Your request has been received", "Our intercessors will carry it to the Lord. Someone from the prayer team will acknowledge it through the contact method you chose."],
    contact: ["Message received", "Thank you for writing to us. The ministry team will get back to you through the contact detail you gave."],
    testimony: ["Thank you for sharing", "Your testimony has been received. Our team will review it, and with your permission it may be published on this page to encourage others."],
    newsletter: ["You are on the list", "Thank you for subscribing. We will send you prayer announcements and ministry updates."],
    watch: ["Thank you, intercessor", "Your watch sign-up has been received. The team will confirm your hour with you."]
  };
  $$("form[data-mail-form]").forEach(function (form) {
    var kind = KIND[form.getAttribute("data-subject")] || "contact";
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;
      var payload = { form: kind }, data = new FormData(form);
      data.forEach(function (v, k) { payload[k] = v; });
      var btn = form.querySelector("button[type=submit]"), label = btn.innerHTML;
      btn.disabled = true; btn.textContent = "Sending…";
      var note = form.querySelector(".form-api-err"); if (note) note.remove();
      fetch("/api/submit", { method: "POST", headers: { "Content-Type": "application/json", "X-PI": "1" }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json().catch(function () { return {}; }); })
        .then(function (j) {
          if (j && j.ok) {
            var t = THANKS[kind];
            var box = document.createElement("div"); box.className = "form-thanks"; box.setAttribute("role", "status");
            box.innerHTML = '<span class="ft-ic">✓</span><h3></h3><p></p>';
            box.querySelector("h3").textContent = t[0]; box.querySelector("p").textContent = t[1];
            form.replaceWith(box); box.scrollIntoView({ block: "center", behavior: "smooth" });
          } else { throw new Error((j && j.error) || "We could not send that just now. Please try again, or reach us on WhatsApp."); }
        })
        .catch(function (er) {
          btn.disabled = false; btn.innerHTML = label;
          var p = document.createElement("p"); p.className = "form-err form-api-err"; p.textContent = er.message || "Something went wrong. Please try again.";
          form.insertBefore(p, btn); p.scrollIntoView({ block: "center", behavior: "smooth" });
        });
    });
  });
  $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });
})();

/* ---- Version D: homepage highlight slider (auto-advance, arrows, tabs, swipe, pause on hover) ---- */
(function () {
  var root = document.querySelector("[data-hs]");
  if (!root) return;
  var slides = root.querySelectorAll(".hs-slide"), tabs = root.querySelectorAll(".hs-tab");
  var MS = 3500, i = 0, timer = null, paused = false;
  var reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  root.style.setProperty("--hs-ms", MS + "ms");
  function show(n) {
    i = (n + slides.length) % slides.length;
    slides.forEach(function (s, k) { var on = k === i; s.classList.toggle("is-on", on); if (on) s.removeAttribute("aria-hidden"); else s.setAttribute("aria-hidden", "true"); });
    tabs.forEach(function (t, k) { t.classList.remove("is-on"); if (k === i) { void t.offsetWidth; t.classList.add("is-on"); } });
    schedule();
  }
  function schedule() { clearTimeout(timer); if (!paused && !reduce) timer = setTimeout(function () { show(i + 1); }, MS); }
  function pause(p) { paused = p; root.classList.toggle("is-paused", p); if (p) clearTimeout(timer); else schedule(); }
  root.querySelector(".hs-arrow.prev").addEventListener("click", function () { show(i - 1); });
  root.querySelector(".hs-arrow.next").addEventListener("click", function () { show(i + 1); });
  tabs.forEach(function (t) { t.addEventListener("click", function () { show(+t.dataset.go); }); });
  root.addEventListener("mouseenter", function () { pause(true); });
  root.addEventListener("mouseleave", function () { pause(false); });
  root.addEventListener("focusin", function () { pause(true); });
  root.addEventListener("focusout", function () { pause(false); });
  document.addEventListener("visibilitychange", function () { if (document.hidden) clearTimeout(timer); else schedule(); });
  var x0 = null;
  root.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  root.addEventListener("touchend", function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
  if (reduce) root.classList.add("is-paused");
  schedule();
})();

/* ---- site search overlay ---- */
(function () {
  var btns = document.querySelectorAll("[data-search-open]");
  if (!btns.length) return;
  var box = null, input, list, index = null, loading = false;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function build() {
    box = document.createElement("div"); box.className = "srch"; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Search the site");
    box.innerHTML = '<div class="srch-box"><div class="srch-bar"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><input type="search" placeholder="Search teachings, events, outreach, giving…" aria-label="Search"><button class="srch-close" type="button">ESC</button></div><ul class="srch-res"></ul><p class="srch-hint">Try: prayer, outreach, give, Zoom, prophetic, salvation</p></div>';
    document.body.appendChild(box);
    input = box.querySelector("input"); list = box.querySelector(".srch-res");
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.querySelector(".srch-close").addEventListener("click", close);
    input.addEventListener("input", run);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") { var a = list.querySelector("a"); if (a) location.href = a.getAttribute("href"); } });
  }
  function load(cb) {
    if (index) return cb();
    if (loading) return; loading = true;
    fetch("assets/search.json").then(function (r) { return r.json(); }).then(function (j) { index = j; cb(); }).catch(function () { index = []; cb(); });
  }
  function run() {
    var q = input.value.trim().toLowerCase();
    if (q.length < 2) { list.innerHTML = ""; return; }
    load(function () {
      var words = q.split(/\s+/), out = [];
      index.forEach(function (d) {
        var t = d.t.toLowerCase(), x = d.x.toLowerCase(), score = 0, ok = true;
        words.forEach(function (w) { var a = t.indexOf(w) > -1, b = x.indexOf(w) > -1; if (!a && !b) ok = false; score += (a ? 5 : 0) + (b ? 1 : 0); });
        if (ok) out.push({ d: d, s: score });
      });
      out.sort(function (a, b) { return b.s - a.s; });
      if (!out.length) { list.innerHTML = '<li class="srch-empty">No results for “' + esc(input.value) + '”. Try a different word.</li>'; return; }
      var re = new RegExp("(" + words.map(function (w) { return w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")", "ig");
      list.innerHTML = out.slice(0, 8).map(function (o) {
        var x = o.d.x, i = x.toLowerCase().indexOf(words[0]), snip = i > 60 ? "…" + x.slice(i - 50, i + 110) : x.slice(0, 140);
        return '<li><a href="' + o.d.u + '"><strong>' + esc(o.d.t).replace(re, "<mark>$1</mark>") + '</strong><span>' + esc(snip).replace(re, "<mark>$1</mark>") + "</span></a></li>";
      }).join("");
    });
  }
  function open() { if (!box) build(); box.classList.add("open"); input.value = ""; list.innerHTML = ""; setTimeout(function () { input.focus(); }, 30); load(function () {}); }
  function close() { if (box) box.classList.remove("open"); }
  btns.forEach(function (b) { b.addEventListener("click", open); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); if ((e.key === "/" || (e.key === "k" && (e.ctrlKey || e.metaKey))) && !/INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || "")) { e.preventDefault(); open(); } });
})();

/* ---- forms: "email or WhatsApp" check, contact topic prefill ---- */
(function () {
  document.querySelectorAll("form[data-require-one]").forEach(function (form) {
    var names = form.getAttribute("data-require-one").split(","), err = document.createElement("p");
    err.className = "form-err"; err.hidden = true; err.textContent = "Please give us an email address or a WhatsApp number so we can reach you.";
    var btn = form.querySelector("button[type=submit]"); form.insertBefore(err, btn);
    form.addEventListener("submit", function (e) {
      var any = names.some(function (n) { var el = form.elements[n]; return el && el.value.trim(); });
      err.hidden = any;
      if (!any) { e.preventDefault(); e.stopImmediatePropagation(); err.scrollIntoView({ block: "center", behavior: "smooth" }); }
    }, true);
  });
  var topic = new URLSearchParams(location.search).get("topic"), sel = document.getElementById("ct"), msg = document.getElementById("cm");
  if (topic && sel) {
    sel.value = topic;
    if (topic === "salvation" && msg && !msg.value) msg.value = "I prayed the prayer of salvation and gave my life to Jesus Christ. I would like to be prayed with and guided on my next steps.";
  }
})();

/* ---- notices managed from the dashboard: announcement bar + home ticker ---- */
(function () {
  var D = window.PI_DYN; if (!D || !D.settings) return;
  var a = D.settings.announcement;
  if (a && a.on && a.text) {
    var bar = document.createElement(a.link ? "a" : "div");
    bar.className = "pi-annc"; if (a.link) bar.href = a.link;
    bar.textContent = a.text;
    document.body.insertBefore(bar, document.body.firstChild);
  }
  var t = D.settings.ticker, track = document.querySelector(".strip-track");
  if (track && t && t.length) {
    var one = t.map(function (x) { var s = document.createElement("span"); s.textContent = x; return s; });
    var n = Math.max(2, Math.ceil(10 / t.length) * 2);
    track.textContent = ""; for (var i = 0; i < n; i++) one.forEach(function (s) { track.appendChild(s.cloneNode(true)); });
  }
})();
