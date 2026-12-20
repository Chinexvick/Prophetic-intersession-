/* Prophetic Intercession dashboard (vanilla JS). All access rules are enforced by the server; this only shapes the screens. */
(function () {
  "use strict";
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var app = $("#app");
  var S = { user: null, route: "home", counts: {}, cache: {} };
  var PERM_LABEL = { prayers: "Prayer requests", messages: "Contact messages", newsletter: "Newsletter sign-ups", testimonies: "Testimonies", events: "Events & programs", posts: "Blog posts", gallery: "Gallery", site: "Site notices & settings" };
  var PERM_HELP = { prayers: "Read, follow up and add notes", messages: "Read and reply to messages & watch sign-ups", newsletter: "See and export the mailing list", testimonies: "Review, approve and publish testimonies", events: "Add and edit programs", posts: "Write and publish blog posts", gallery: "Upload and remove photos", site: "Top announcement bar, ticker, notifications" };
  var PRESETS = [["Prayer team", ["prayers", "messages"]], ["Media team", ["posts", "gallery", "events", "site"]], ["Welcome team", ["messages", "newsletter", "testimonies"]], ["Everything", Object.keys(PERM_LABEL)]];

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function fmt(iso, withTime) {
    if (!iso) return "";
    var d = new Date(iso); if (isNaN(d)) return "";
    var o = { day: "numeric", month: "short", year: "numeric" };
    if (withTime !== false) { o.hour = "2-digit"; o.minute = "2-digit"; }
    return d.toLocaleString("en-GB", o);
  }
  function toast(msg, bad) { var t = $("#toast"); t.textContent = msg; t.className = "show" + (bad ? " bad" : ""); clearTimeout(t._t); t._t = setTimeout(function () { t.className = ""; }, 3200); }

  function api(path, body) {
    return fetch(path, { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-PI": "1" }, body: JSON.stringify(body) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { j._status = r.status; return j; }); })
      .catch(function () { return { error: "No connection. Check your internet and try again.", _status: 0 }; });
  }
  /* Cloudflare Turnstile token (a quick human check) for the sign-in steps */
  var TS = { key: null, ready: null };
  function tsInit() {
    if (TS.ready) return TS.ready;
    TS.ready = api("/api/auth", { action: "cfg" }).then(function (j) {
      TS.key = j.sitekey || ""; if (!TS.key) return;
      return new Promise(function (ok) { var s = document.createElement("script"); s.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"; s.async = true; s.onload = ok; s.onerror = ok; document.head.appendChild(s); });
    });
    return TS.ready;
  }
  function tsToken() {
    return tsInit().then(function () {
      if (!TS.key || !window.turnstile) return "";
      return new Promise(function (ok) {
        var box = document.getElementById("ts-box");
        if (!box) { box = document.createElement("div"); box.id = "ts-box"; box.style.cssText = "position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:60"; document.body.appendChild(box); }
        box.innerHTML = "";
        var hint = setTimeout(function () { toast("Please tick “Verify you are human” at the bottom of the screen.", false); }, 3500);
        var give = setTimeout(function () { ok(""); }, 90000);
        function done(t) { clearTimeout(hint); clearTimeout(give); ok(t); }
        window.turnstile.render(box, { sitekey: TS.key, appearance: "interaction-only", callback: function (t) { done(t); }, "error-callback": function () { done(""); }, "timeout-callback": function () { done(""); } });
      });
    });
  }
  function authApi(body) { return tsToken().then(function (t) { body.ts = t; return api("/api/auth", body); }); }
  function adm(body) {
    return api("/api/admin", body).then(function (j) {
      if (j._status === 401) { S.user = null; showLogin("Your session ended. Please sign in again."); return j; }
      return j;
    });
  }

  /* ================= sign in ================= */
  var L = { email: "", step: "email" };
  function showLogin(note) {
    document.body.classList.remove("in");
    L.step = "email"; L.email = L.email || "";
    renderLogin(note ? { type: "info", text: note } : null);
  }
  function renderLogin(m, extra) {
    extra = extra || {};
    var h = '<div class="auth"><div class="auth-card"><div class="auth-brand"><img src="/admin/logo.png" alt=""><div><b>Prophetic Intercession</b><small>Ministry dashboard</small></div></div>';
    if (L.step === "email") {
      h += '<h1>Sign in</h1><p>This dashboard is for approved ministry admins only. Enter your email address to continue.</p>' + msg(m) +
        '<form id="f-email" novalidate><div class="field"><label for="em">Email address</label><input id="em" type="email" autocomplete="email" inputmode="email" value="' + esc(L.email) + '" required autofocus></div><button class="btn block" type="submit">Continue</button></form>';
    } else if (L.step === "password") {
      h += '<h1>Welcome back</h1><p>Signing in as <b>' + esc(L.email) + '</b> &middot; <button class="linkbtn" id="chg">change</button></p>' + msg(m) +
        '<form id="f-pw" novalidate><div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required autofocus></div><button class="btn block" type="submit">Sign in</button></form>' +
        '<p style="margin:16px 0 0;text-align:center"><button class="linkbtn" id="forgot">Forgot your password?</button></p>';
    } else {
      var reset = L.reset;
      h += '<h1>' + (reset ? "Reset your password" : "Create your password") + '</h1><p>We sent a 6-digit code to <b>' + esc(L.email) + '</b>. Enter it below and choose a password you will use to sign in from now on.</p>' + msg(m) +
        '<form id="f-code" novalidate><div class="field"><label for="cd">6-digit code</label><input id="cd" class="code-in" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="······" required autofocus></div>' +
        (reset ? "" : '<div class="field"><label for="nm">Your name</label><input id="nm" type="text" autocomplete="name" placeholder="e.g. Mama Chayil"><div class="hint">Shown to your team in the dashboard.</div></div>') +
        '<div class="field"><label for="np">New password</label><input id="np" type="password" autocomplete="new-password" required><div class="hint">At least 10 characters, with letters and numbers.</div></div>' +
        '<div class="field"><label for="np2">Confirm password</label><input id="np2" type="password" autocomplete="new-password" required></div>' +
        '<button class="btn block" type="submit">' + (reset ? "Save password & sign in" : "Create password & sign in") + '</button></form>' +
        '<p style="margin:16px 0 0;text-align:center"><button class="linkbtn" id="resend">Send a new code</button> &middot; <button class="linkbtn" id="chg">Use a different email</button></p>';
    }
    h += '</div></div>';
    app.innerHTML = h;
    var f;
    if ((f = $("#f-email"))) f.addEventListener("submit", function (e) { e.preventDefault(); startFlow($("#em").value, f); });
    if ((f = $("#f-pw"))) f.addEventListener("submit", function (e) {
      e.preventDefault(); busy(f, true);
      authApi({ action: "login", email: L.email, password: $("#pw").value }).then(function (j) {
        busy(f, false); if (j.user) return enter(j.user); renderLogin({ type: "err", text: j.error || "Sign-in failed." });
      });
    });
    if ((f = $("#f-code"))) f.addEventListener("submit", function (e) {
      e.preventDefault();
      if ($("#np").value !== $("#np2").value) return renderLoginKeep({ type: "err", text: "The two passwords do not match." });
      busy(f, true);
      authApi({ action: "code", email: L.email, code: $("#cd").value, password: $("#np").value, name: $("#nm") ? $("#nm").value : "" }).then(function (j) {
        busy(f, false); if (j.user) return enter(j.user); renderLoginKeep({ type: "err", text: j.error || "That did not work." });
      });
    });
    if ($("#chg")) $("#chg").onclick = function () { L.step = "email"; renderLogin(); };
    if ($("#forgot")) $("#forgot").onclick = function () { sendCode("forgot"); };
    if ($("#resend")) $("#resend").onclick = function () { sendCode(L.reset ? "forgot" : "start"); };
  }
  function renderLoginKeep(m) { var c = $("#cd") && $("#cd").value; renderLogin(m); if (c && $("#cd")) $("#cd").value = c; }
  function msg(m) { return m ? '<div class="msg ' + (m.type || "info") + '">' + esc(m.text) + '</div>' : ""; }
  function busy(form, on) { $$("button[type=submit]", form).forEach(function (b) { b.disabled = on; }); }
  function startFlow(email, form) {
    email = String(email || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return renderLogin({ type: "err", text: "Please enter a valid email address." });
    L.email = email; busy(form, true);
    authApi({ action: "start", email: email }).then(function (j) {
      if (j.error) { L.step = "email"; return renderLogin({ type: "err", text: j.error }); }
      if (j.next === "code") { L.step = "code"; L.reset = false; return renderLogin(codeNote(j)); }
      L.step = "password"; renderLogin();
    });
  }
  function codeNote(j) {
    return j.sent === false ? { type: "err", text: "We could not send the email just now (" + (j.mailError || "mail not set up") + "). Please contact the site administrator." } : { type: "ok", text: "Code sent. Check your inbox (and your spam folder)." };
  }
  function sendCode(kind) {
    authApi({ action: kind, email: L.email }).then(function (j) {
      if (j.error) return renderLogin({ type: "err", text: j.error });
      L.step = "code"; L.reset = kind === "forgot"; renderLogin(codeNote(j));
    });
  }

  /* ================= shell ================= */
  var ICON = {
    home: '<path d="M3 11l9-8 9 8M5 10v10h14V10"/>', prayers: '<path d="M12 21s-7-4.5-9-9a5 5 0 019-3 5 5 0 019 3c-2 4.5-9 9-9 9z"/>', messages: '<path d="M4 5h16v11H8l-4 4V5z"/>',
    testimonies: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', newsletter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    events: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', posts: '<path d="M5 3h10l4 4v14H5z"/><path d="M9 12h6M9 16h6"/>', gallery: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 8"/>',
    site: '<path d="M4 7h16M4 12h16M4 17h10"/>', team: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 010 7M18 15c2 .6 3.2 2.2 3.5 5"/>',
    activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', account: '<circle cx="12" cy="8" r="4"/><path d="M4 21c.8-4 4-6 8-6s7.2 2 8 6"/>'
  };
  var NAV = [
    ["home", "Overview"], ["prayers", "Prayer requests", "prayers"], ["messages", "Messages", "messages"], ["testimonies", "Testimonies", "testimonies"], ["newsletter", "Newsletter", "newsletter"],
    ["sep"], ["events", "Events & programs", "events"], ["posts", "Blog posts", "posts"], ["gallery", "Gallery", "gallery"], ["site", "Site notices", "site"],
    ["sep"], ["team", "Team & access", "@super"], ["activity", "Activity log", "@super"], ["account", "My account"]
  ];
  function can(p) { return !p || S.user.role === "super" || S.user.permissions.indexOf(p) > -1; }
  function allowed(id) { var n = NAV.filter(function (x) { return x[0] === id; })[0]; if (!n) return false; var p = n[2]; if (p === "@super") return S.user.role === "super"; return can(p); }
  function enter(user) {
    S.user = user; document.body.classList.add("in");
    var hash = (location.hash || "").replace(/^#\/?/, "") || "home";
    S.route = allowed(hash) ? hash : "home";
    renderShell(); refreshCounts();
  }
  function navHtml() {
    return NAV.map(function (n) {
      if (n[0] === "sep") return '<div class="sep"></div>';
      if (!allowed(n[0])) return "";
      var badge = ""; var c = { prayers: S.counts.prayersNew, messages: S.counts.messagesNew, testimonies: S.counts.testimoniesPending }[n[0]];
      if (c) badge = '<span class="n">' + c + '</span>';
      return '<a href="#/' + n[0] + '" data-r="' + n[0] + '" class="' + (S.route === n[0] ? "on" : "") + '"><svg viewBox="0 0 24 24">' + ICON[n[0]] + '</svg>' + esc(n[1]) + badge + '</a>';
    }).join("");
  }
  function renderShell() {
    app.innerHTML = '<div class="top"><button id="mb" aria-label="Menu">&#9776;</button><b>Prophetic Intercession</b></div><div class="shell"><aside class="side" id="side">' +
      '<div class="auth-brand"><img src="/admin/logo.png" alt=""><div><b>Prophetic Intercession</b><small>Ministry dashboard</small></div></div>' +
      '<nav class="nav" id="nav">' + navHtml() + '</nav>' +
      '<div class="side-foot"><b>' + esc(S.user.name || "Welcome") + '</b><span>' + esc(S.user.email) + '</span><div><span class="badge b-' + S.user.role + '" style="margin-top:6px">' + (S.user.role === "super" ? "Super admin" : "Team member") + '</span></div>' +
      '<button class="btn ghost sm" id="out" style="color:#fff;border-color:rgba(255,255,255,.3)">Sign out</button><a class="btn ghost sm" href="../" target="_blank" rel="noopener" style="color:#fff;border-color:rgba(255,255,255,.3);margin-top:8px;width:100%">View website &#8599;</a></div></aside>' +
      '<main class="main" id="main"></main></div>';
    $("#mb").onclick = function () { $("#side").classList.toggle("open"); };
    $("#out").onclick = function () { api("/api/auth", { action: "logout" }).then(function () { S.user = null; L.step = "email"; L.email = ""; showLogin(); }); };
    $("#side").addEventListener("click", function (e) { if (e.target.closest("[data-r]")) $("#side").classList.remove("open"); else if (e.target === $("#side")) $("#side").classList.remove("open"); });
    route();
  }
  function refreshCounts() {
    adm({ r: "summary" }).then(function (j) { if (j.counts) { S.counts = j.counts; var n = $("#nav"); if (n) n.innerHTML = navHtml(); if (S.route === "home") renderHome(); } });
  }
  window.addEventListener("hashchange", function () {
    if (!S.user) return;
    var h = (location.hash || "").replace(/^#\/?/, "") || "home";
    S.route = allowed(h) ? h : "home"; $("#nav").innerHTML = navHtml(); route(); refreshCounts();
  });
  function route() {
    var m = $("#main"); if (!m) return;
    window.scrollTo(0, 0);
    var r = S.route;
    if (r === "home") return renderHome();
    if (r === "prayers" || r === "messages") return inbox(r);
    if (r === "testimonies") return testimonies();
    if (r === "newsletter") return subscribers();
    if (r === "events") return events();
    if (r === "posts") return posts();
    if (r === "gallery") return gallery();
    if (r === "site") return siteSettings();
    if (r === "team") return team();
    if (r === "activity") return activity();
    if (r === "account") return account();
  }
  function head(title, sub, actions) {
    return '<div class="page-h"><div><h1>' + esc(title) + '</h1>' + (sub ? '<p>' + esc(sub) + '</p>' : '') + '</div><div class="tools" style="margin:0">' + (actions || "") + '</div></div>';
  }
  function loading() { $("#main").innerHTML += '<div class="empty"><div class="spin" style="margin:auto"></div></div>'; }

  /* ================= modal + forms ================= */
  function modal(title, body, foot, opts) {
    closeModal();
    var o = document.createElement("div"); o.className = "ov"; o.id = "ov";
    o.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '" style="' + (opts && opts.wide ? "width:min(820px,100%)" : "") + '"><div class="modal-h"><h2>' + esc(title) + '</h2><button class="x" aria-label="Close">&times;</button></div><div class="modal-b">' + body + '</div>' + (foot ? '<div class="modal-f">' + foot + '</div>' : "") + '</div>';
    document.body.appendChild(o);
    o.addEventListener("mousedown", function (e) { if (e.target === o) closeModal(); });
    $(".x", o).onclick = closeModal;
    return o;
  }
  function closeModal() { var o = $("#ov"); if (o) o.remove(); }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeModal(); });
  function fld(f, v) {
    var id = "f_" + f.k, val = v == null ? (f.def == null ? "" : f.def) : v, h = '<div class="field"' + (f.half ? "" : "") + '><label for="' + id + '">' + esc(f.label) + (f.req ? " *" : "") + '</label>';
    if (f.type === "textarea") h += '<textarea id="' + id + '" name="' + f.k + '" style="min-height:' + (f.rows || 110) + 'px">' + esc(val) + '</textarea>';
    else if (f.type === "select") h += '<select id="' + id + '" name="' + f.k + '">' + f.opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(val) ? " selected" : "") + '>' + esc(o[1]) + '</option>'; }).join("") + '</select>';
    else if (f.type === "check") return '<label class="check"><input type="checkbox" name="' + f.k + '"' + (val === true || val === "true" ? " checked" : "") + '><span>' + esc(f.label) + (f.help ? '<small>' + esc(f.help) + '</small>' : "") + '</span></label>';
    else if (f.type === "image") h += '<div class="imgf"><img alt="" src="' + esc(val ? imgSrc(val) : "data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==") + '"><input type="text" name="' + f.k + '" id="' + id + '" value="' + esc(val) + '" placeholder="Paste an image address, or upload"><button type="button" class="btn ghost sm" data-up="' + f.k + '">Upload photo</button><input type="file" accept="image/*" hidden data-file="' + f.k + '"></div>';
    else h += '<input id="' + id + '" name="' + f.k + '" type="' + (f.type || "text") + '" value="' + esc(val) + '"' + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : "") + '>';
    if (f.help) h += '<div class="hint">' + esc(f.help) + '</div>';
    return h + '</div>';
  }
  function imgSrc(u) { return /^(https?:|\/)/.test(u) ? u : "../" + u; }
  function formHtml(fields, vals) {
    vals = vals || {}; var out = "", i = 0;
    while (i < fields.length) {
      var f = fields[i];
      if (f.half && fields[i + 1] && fields[i + 1].half) { out += '<div class="two">' + fld(f, vals[f.k]) + fld(fields[i + 1], vals[fields[i + 1].k]) + '</div>'; i += 2; }
      else { out += fld(f, vals[f.k]); i++; }
    }
    return out;
  }
  function readForm(root) {
    var o = {};
    $$("[name]", root).forEach(function (el) { if (el.type === "checkbox") o[el.name] = el.checked; else o[el.name] = el.value; });
    return o;
  }
  /* shrink photos in the browser before uploading */
  function shrink(file) {
    return new Promise(function (ok, no) {
      var fr = new FileReader();
      fr.onerror = function () { no(new Error("Could not read that file.")); };
      fr.onload = function () {
        var im = new Image();
        im.onerror = function () { no(new Error("That does not look like an image.")); };
        im.onload = function () {
          var max = 1400, w = im.width, h = im.height, k = Math.min(1, max / Math.max(w, h));
          var c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          ok(c.toDataURL("image/jpeg", 0.78));
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }
  function uploadFile(file) {
    return shrink(file).then(function (data) {
      return adm({ r: "media", a: "upload", mime: "image/jpeg", data: data }).then(function (j) { if (!j.url) throw new Error(j.error || "Upload failed."); return j.url; });
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("[data-up]"); if (!b) return;
    var inp = b.parentNode.querySelector("[data-file]"); inp.click();
  });
  document.addEventListener("change", function (e) {
    var inp = e.target.closest("[data-file]"); if (!inp || !inp.files[0]) return;
    var wrap = inp.parentNode, txt = wrap.querySelector("input[type=text]"), img = wrap.querySelector("img"), btn = wrap.querySelector("[data-up]");
    btn.disabled = true; btn.textContent = "Uploading…";
    uploadFile(inp.files[0]).then(function (url) { txt.value = url; img.src = imgSrc(url); toast("Photo uploaded"); })
      .catch(function (er) { toast(er.message, true); })
      .then(function () { btn.disabled = false; btn.textContent = "Upload photo"; inp.value = ""; });
  });
  function saveBtn(b, on, t) { b.disabled = on; if (t) b.textContent = on ? t : b.getAttribute("data-t"); }
  function confirmDel(what) { return window.confirm("Delete " + what + "? This cannot be undone."); }

  /* ================= overview ================= */
  function renderHome() {
    var c = S.counts, first = (S.user.name || "").split(" ")[0] || "friend";
    var cards = [
      ["prayers", "prayersNew", "New prayer requests", true], ["messages", "messagesNew", "New messages", true], ["testimonies", "testimoniesPending", "Testimonies to review", true],
      ["newsletter", "subscribers", "Newsletter subscribers"], ["events", "eventsUpcoming", "Upcoming events"], ["posts", "posts", "Published posts"], ["gallery", "photos", "Dashboard photos"]
    ].filter(function (x) { return can(x[0]); });
    $("#main").innerHTML = '<div class="welcome"><h2>Shalom, ' + esc(first) + '</h2><p>' + (S.user.role === "super" ? "You have full access. Use Team & access to give others access to the sections they need." : "Here is what you have access to today.") + '</p></div>' +
      '<div class="stats">' + cards.map(function (x) { var n = c[x[1]]; return '<a class="card stat' + (x[3] && n ? " hot" : "") + '" href="#/' + x[0] + '"><b>' + (n == null ? "–" : n) + '</b><span>' + esc(x[2]) + '</span></a>'; }).join("") + '</div>' +
      (cards.length ? "" : '<div class="card empty"><b>No sections yet</b>The super admin has not given your account access to anything yet.</div>');
  }

  /* ================= inbox (prayers / messages) ================= */
  var INBOX = {
    prayers: { title: "Prayer requests", sub: "Requests sent from the website. Mark them as you pray and follow up.", statuses: ["new", "praying", "followup", "answered", "archived"],
      label: { followup: "Needs follow-up" }, snippet: "request", who: function (x) { return x.name + (x.country ? " · " + x.country : ""); } },
    messages: { title: "Messages", sub: "Contact-form messages, salvation decisions and watch sign-ups.", statuses: ["new", "replied", "archived"], snippet: "message", who: function (x) { return x.name + (x.country ? " · " + x.country : ""); } }
  };
  var IS = { status: "", q: "", rows: [], total: 0 };
  function inbox(kind) {
    var C = INBOX[kind]; IS = { status: "", q: "", rows: [], total: 0, kind: kind };
    $("#main").innerHTML = head(C.title, C.sub) +
      '<div class="tools"><input type="search" id="q" placeholder="Search…" aria-label="Search"><div class="chips" id="chips"></div></div><div class="list" id="list"></div><div class="more" id="more"></div>';
    var t; $("#q").addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { IS.q = $("#q").value; loadInbox(); }, 250); });
    $("#chips").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (!b) return; IS.status = b.getAttribute("data-s"); loadInbox(); });
    loadInbox();
  }
  function loadInbox() {
    var C = INBOX[IS.kind], kind = IS.kind;
    $("#chips").innerHTML = ['""'].concat(C.statuses).map(function (s) { s = s.replace(/"/g, ""); return '<button class="chip' + (IS.status === s ? " on" : "") + '" data-s="' + s + '">' + esc(s ? (C.label && C.label[s]) || s[0].toUpperCase() + s.slice(1) : "All") + '</button>'; }).join("");
    adm({ r: kind, a: "list", status: IS.status, q: IS.q }).then(function (j) {
      if (S.route !== kind) return;
      if (j.error) { $("#list").innerHTML = '<div class="msg err">' + esc(j.error) + '</div>'; return; }
      IS.rows = j.rows; IS.total = j.total;
      $("#list").innerHTML = j.rows.length ? j.rows.map(function (x) {
        return '<div class="row-card" data-id="' + x.id + '" tabindex="0" role="button"><div><h3>' + esc(C.who(x)) + (x.topic && x.topic !== "general" ? ' <span class="badge b-staff">' + esc(x.topic) + '</span>' : "") + (x.is_private ? ' <span class="badge b-staff">private</span>' : "") + '</h3><div class="meta">' + fmt(x.created_at) + '</div></div>' +
          '<span class="badge b-' + x.status + '">' + esc((C.label && C.label[x.status]) || x.status) + '</span><div class="snip">' + esc(x[C.snippet]) + '</div></div>';
      }).join("") : '<div class="card empty"><b>Nothing here yet</b>' + (IS.q || IS.status ? "No matches. Try clearing the search or filter." : "New " + C.title.toLowerCase() + " from the website will appear here.") + '</div>';
      $("#more").textContent = j.total > j.rows.length ? "Showing " + j.rows.length + " of " + j.total + ". Use search to narrow down." : "";
    });
    $("#list").onclick = function (e) { var c = e.target.closest("[data-id]"); if (c) openInbox(+c.getAttribute("data-id")); };
    $("#list").onkeydown = function (e) { if (e.key === "Enter") { var c = e.target.closest("[data-id]"); if (c) openInbox(+c.getAttribute("data-id")); } };
  }
  function contactLinks(x) {
    var l = [];
    if (x.email) l.push('<a class="btn ghost sm" href="mailto:' + esc(x.email) + '">Email</a>');
    var wa = String(x.whatsapp || "").replace(/[^\d]/g, ""); if (wa.length > 6) l.push('<a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/' + wa + '">WhatsApp</a>');
    return l.join(" ");
  }
  function openInbox(id) {
    var kind = IS.kind, C = INBOX[kind], x = IS.rows.filter(function (r) { return r.id === id; })[0]; if (!x) return;
    var kv = kind === "prayers"
      ? [["From", x.name], ["Country", x.country], ["Email", x.email], ["WhatsApp", x.whatsapp], ["Prefers", x.contact_pref], ["Received", fmt(x.created_at)], ["Visibility", x.is_private ? "Only intercessors may see this" : "Normal"]]
      : [["From", x.name], ["Country", x.country], ["Email", x.email], ["WhatsApp", x.whatsapp], ["About", x.topic], ["Received", fmt(x.created_at)]];
    var by = x.handled_by ? '<div class="hint" style="margin-bottom:10px">Last updated by ' + esc(x.handled_by) + '</div>' : "";
    var o = modal(kind === "prayers" ? "Prayer request" : "Message",
      '<dl class="kv">' + kv.filter(function (r) { return r[1]; }).map(function (r) { return '<dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd>'; }).join("") + '</dl>' +
      '<div class="say">' + esc(x[C.snippet]) + '</div><div style="margin-bottom:14px">' + contactLinks(x) + '</div>' +
      fld({ k: "status", label: "Status", type: "select", opts: C.statuses.map(function (s) { return [s, (C.label && C.label[s]) || s[0].toUpperCase() + s.slice(1)]; }) }, x.status) +
      fld({ k: "notes", label: "Team notes (private)", type: "textarea", rows: 90 }, x.notes) + by,
      '<button class="btn danger sm" id="del">Delete</button><div class="grp"><button class="btn ghost" id="cl">Close</button><button class="btn" id="sv" data-t="Save">Save</button></div>');
    $("#cl", o).onclick = closeModal;
    $("#del", o).onclick = function () { if (!confirmDel("this " + (kind === "prayers" ? "prayer request" : "message"))) return; adm({ r: kind, a: "delete", id: id }).then(function (j) { if (j.error) return toast(j.error, true); closeModal(); toast("Deleted"); loadInbox(); refreshCounts(); }); };
    $("#sv", o).onclick = function () { var b = this; saveBtn(b, true, "Saving…"); adm({ r: kind, a: "update", id: id, data: readForm(o) }).then(function (j) { saveBtn(b, false, "x"); if (j.error) return toast(j.error, true); closeModal(); toast("Saved"); loadInbox(); refreshCounts(); }); };
  }

  /* ================= testimonies ================= */
  var TS = { status: "pending", q: "", rows: [] };
  function testimonies() {
    TS = { status: "pending", q: "", rows: [] };
    $("#main").innerHTML = head("Testimonies", "Review what visitors share. Only approved testimonies appear on the website.", '<button class="btn" id="add">+ Add a testimony</button>') +
      '<div class="tools"><input type="search" id="q" placeholder="Search…" aria-label="Search"><div class="chips" id="chips"></div></div><div class="list" id="list"></div>';
    $("#add").onclick = function () { editTestimony(null); };
    var t; $("#q").addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { TS.q = $("#q").value; loadT(); }, 250); });
    $("#chips").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (!b) return; TS.status = b.getAttribute("data-s"); loadT(); });
    $("#list").onclick = function (e) { var c = e.target.closest("[data-id]"); if (c) editTestimony(+c.getAttribute("data-id")); };
    loadT();
  }
  function loadT() {
    $("#chips").innerHTML = [["", "All"], ["pending", "To review"], ["approved", "Published"], ["rejected", "Declined"]].map(function (s) { return '<button class="chip' + (TS.status === s[0] ? " on" : "") + '" data-s="' + s[0] + '">' + s[1] + '</button>'; }).join("");
    adm({ r: "testimonies", a: "list", status: TS.status, q: TS.q }).then(function (j) {
      if (S.route !== "testimonies") return;
      if (j.error) { $("#list").innerHTML = '<div class="msg err">' + esc(j.error) + '</div>'; return; }
      TS.rows = j.rows;
      $("#list").innerHTML = j.rows.length ? j.rows.map(function (x) {
        return '<div class="row-card" data-id="' + x.id + '" tabindex="0"><div><h3>' + esc(x.name) + (x.place ? " · " + esc(x.place) : "") + (x.featured ? ' <span class="badge b-staff">featured</span>' : "") + (x.anonymous ? ' <span class="badge b-staff">anonymous</span>' : "") + (!x.permission ? ' <span class="badge b-pending">no publish permission</span>' : "") + '</h3><div class="meta">' + fmt(x.created_at) + '</div></div><span class="badge b-' + x.status + '">' + (x.status === "approved" ? "published" : x.status === "pending" ? "to review" : "declined") + '</span><div class="snip">' + esc(x.body) + '</div></div>';
      }).join("") : '<div class="card empty"><b>Nothing here</b>' + (TS.status === "pending" ? "No testimonies are waiting for review." : "No testimonies in this view.") + '</div>';
    });
  }
  function editTestimony(id) {
    var x = id ? TS.rows.filter(function (r) { return r.id === id; })[0] : { status: "approved" };
    if (id && !x) return;
    var F = [{ k: "name", label: "Name", req: true, half: true }, { k: "place", label: "City / Country", half: true }, { k: "body", label: "Testimony", type: "textarea", req: true, rows: 170 },
      { k: "anonymous", label: "Publish anonymously", type: "check", help: "Hides the name and place on the website." }];
    if (id) F.push({ k: "featured", label: "Feature at the top", type: "check" });
    var info = id ? '<dl class="kv"><dt>Received</dt><dd>' + fmt(x.created_at) + '</dd><dt>Contact</dt><dd>' + esc(x.contact || "—") + '</dd><dt>Permission</dt><dd>' + (x.permission ? "They agreed it may be published" : "They did NOT tick the publish permission") + '</dd></dl>' : '<div class="msg info">Only add testimonies that the person has given you permission to publish.</div>';
    var foot = id ? '<button class="btn danger sm" id="del">Delete</button><div class="grp"><button class="btn danger sm" id="rj">Decline</button><button class="btn" id="ap" data-t="Approve & publish">Approve &amp; publish</button><button class="btn ghost" id="sv" data-t="Save changes">Save changes</button></div>' :
      '<span></span><div class="grp"><button class="btn ghost" id="cl">Cancel</button><button class="btn" id="sv" data-t="Publish">Publish</button></div>';
    var o = modal(id ? "Review testimony" : "Add a testimony", info + formHtml(F, x), foot, { wide: true });
    function save(status) {
      var d = readForm(o); if (status) d.status = status;
      var b = $("#sv", o) || $("#ap", o); saveBtn(b, true);
      return adm(id ? { r: "testimonies", a: "update", id: id, data: d } : { r: "testimonies", a: "create", data: d }).then(function (j) { saveBtn(b, false); if (j.error) return toast(j.error, true); closeModal(); toast(status === "approved" ? "Published on the website (live within a minute)" : "Saved"); loadT(); refreshCounts(); });
    }
    if ($("#cl", o)) $("#cl", o).onclick = closeModal;
    $("#sv", o).onclick = function () { save(); };
    if (id) {
      $("#ap", o).onclick = function () { save("approved"); };
      $("#rj", o).onclick = function () { save("rejected"); };
      $("#del", o).onclick = function () { if (!confirmDel("this testimony")) return; adm({ r: "testimonies", a: "delete", id: id }).then(function (j) { if (j.error) return toast(j.error, true); closeModal(); toast("Deleted"); loadT(); refreshCounts(); }); };
    }
  }

  /* ================= newsletter ================= */
  var SUB = { q: "", rows: [], status: "" };
  function subscribers() {
    SUB = { q: "", rows: [], status: "" };
    $("#main").innerHTML = head("Newsletter", "People who signed up for updates.", '<button class="btn ghost" id="csv">Download list (CSV)</button><button class="btn" id="add">+ Add subscriber</button>') +
      '<div class="tools"><input type="search" id="q" placeholder="Search name, email or country…" aria-label="Search"><div class="chips" id="chips"></div></div><div class="tw"><table class="t"><thead><tr><th>Name</th><th>Email</th><th>Country</th><th>Joined</th><th>Status</th></tr></thead><tbody id="tb"></tbody></table></div><div class="more" id="more"></div>';
    var t; $("#q").addEventListener("input", function () { clearTimeout(t); t = setTimeout(function () { SUB.q = $("#q").value; loadSub(); }, 250); });
    $("#chips").addEventListener("click", function (e) { var b = e.target.closest("[data-s]"); if (!b) return; SUB.status = b.getAttribute("data-s"); loadSub(); });
    $("#add").onclick = function () { editSub(null); };
    $("#tb").onclick = function (e) { var r = e.target.closest("[data-id]"); if (r) editSub(+r.getAttribute("data-id")); };
    $("#csv").onclick = function () {
      adm({ r: "subscribers", a: "list", limit: 500, status: "active" }).then(function (j) {
        if (j.error) return toast(j.error, true);
        var lines = [["Name", "Email", "Country", "Joined"]].concat(j.rows.map(function (x) { return [x.name, x.email, x.country, (x.created_at || "").slice(0, 10)]; }));
        var csv = lines.map(function (r) { return r.map(function (v) { v = String(v == null ? "" : v); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
        var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv" })); a.download = "newsletter-subscribers.csv"; document.body.appendChild(a); a.click(); a.remove();
        toast("Downloaded " + j.rows.length + " subscribers");
      });
    };
    loadSub();
  }
  function loadSub() {
    $("#chips").innerHTML = [["", "All"], ["active", "Subscribed"], ["unsubscribed", "Unsubscribed"]].map(function (s) { return '<button class="chip' + (SUB.status === s[0] ? " on" : "") + '" data-s="' + s[0] + '">' + s[1] + '</button>'; }).join("");
    adm({ r: "subscribers", a: "list", q: SUB.q, status: SUB.status }).then(function (j) {
      if (S.route !== "newsletter") return;
      if (j.error) { $("#tb").innerHTML = '<tr><td colspan="5">' + esc(j.error) + '</td></tr>'; return; }
      SUB.rows = j.rows;
      $("#tb").innerHTML = j.rows.length ? j.rows.map(function (x) { return '<tr data-id="' + x.id + '"><td>' + esc(x.name || "—") + '</td><td>' + esc(x.email) + '</td><td>' + esc(x.country || "") + '</td><td>' + fmt(x.created_at, false) + '</td><td><span class="badge b-' + x.status + '">' + (x.status === "active" ? "subscribed" : x.status) + '</span></td></tr>'; }).join("") : '<tr><td colspan="5" class="empty">No subscribers found.</td></tr>';
      $("#more").textContent = j.total > j.rows.length ? "Showing " + j.rows.length + " of " + j.total + ". Use search to narrow down." : j.total + " in total";
    });
  }
  function editSub(id) {
    var x = id ? SUB.rows.filter(function (r) { return r.id === id; })[0] : {};
    var F = [{ k: "name", label: "Name", half: true }, { k: "email", label: "Email", type: "email", req: true, half: true }, { k: "country", label: "Country" }];
    if (id) F.push({ k: "status", label: "Status", type: "select", opts: [["active", "Subscribed"], ["unsubscribed", "Unsubscribed"]] });
    var o = modal(id ? "Subscriber" : "Add subscriber", formHtml(F, x), (id ? '<button class="btn danger sm" id="del">Remove</button>' : "<span></span>") + '<div class="grp"><button class="btn ghost" id="cl">Cancel</button><button class="btn" id="sv" data-t="Save">Save</button></div>');
    $("#cl", o).onclick = closeModal;
    $("#sv", o).onclick = function () { var b = this; saveBtn(b, true); adm(id ? { r: "subscribers", a: "update", id: id, data: readForm(o) } : { r: "subscribers", a: "create", data: readForm(o) }).then(function (j) { saveBtn(b, false); if (j.error) return toast(j.error, true); closeModal(); toast("Saved"); loadSub(); }); };
    if (id) $("#del", o).onclick = function () { if (!confirmDel("this subscriber")) return; adm({ r: "subscribers", a: "delete", id: id }).then(function (j) { if (j.error) return toast(j.error, true); closeModal(); toast("Removed"); loadSub(); }); };
  }

  /* ================= events ================= */
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function toLocalInput(iso) { if (!iso) return ""; var d = new Date(iso); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + "T" + pad(d.getHours()) + ":" + pad(d.getMinutes()); }
  function autoDate(start) { return new Date(start).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Douala" }); }
  function autoTime(start) { return new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Douala" }).format(new Date(start)).toUpperCase() + " WAT"; }
  var EV = { rows: [] };
  function events() {
    $("#main").innerHTML = head("Events & programs", "Gatherings shown on the Programs page and the home page.", '<button class="btn" id="add">+ Add an event</button>') + '<div class="list" id="list"></div>';
    $("#add").onclick = function () { editEvent(null); };
    $("#list").onclick = function (e) { var c = e.target.closest("[data-id]"); if (c) editEvent(+c.getAttribute("data-id")); };
    adm({ r: "events", a: "list" }).then(function (j) {
      if (S.route !== "events") return; if (j.error) { $("#list").innerHTML = '<div class="msg err">' + esc(j.error) + '</div>'; return; }
      EV.rows = j.rows;
      $("#list").innerHTML = (j.rows.length ? '<div class="msg info">The programs already built into the website (like the 24 Hours Prayer Stretch) stay as they are. Events you add here appear next to them.</div>' : '<div class="msg info">The programs already built into the website stay as they are. Events you add here appear next to them.</div>') + (j.rows.length ? j.rows.map(function (x) {
        var past = new Date(x.end_at) < new Date();
        return '<div class="row-card" data-id="' + x.id + '" tabindex="0"><div><h3>' + esc(x.title) + '</h3><div class="meta">' + fmt(x.start_at) + (x.venue ? " · " + esc(x.venue) : "") + '</div></div><span class="badge ' + (x.published ? (past ? "b-archived" : "b-approved") : "b-draft") + '">' + (!x.published ? "hidden" : past ? "past" : "upcoming") + '</span></div>';
      }).join("") : '<div class="card empty"><b>No events added yet</b>Click “Add an event” to announce the next gathering.</div>');
    });
  }
  function editEvent(id) {
    var x = id ? EV.rows.filter(function (r) { return r.id === id; })[0] : { published: true, host: "Prophetic Intercessor", venue: "Zoom" };
    var v = Object.assign({}, x, { start_at: toLocalInput(x.start_at), end_at: toLocalInput(x.end_at) });
    var F = [{ k: "title", label: "Event title", req: true }, { k: "start_at", label: "Starts", type: "datetime-local", req: true, half: true }, { k: "end_at", label: "Ends", type: "datetime-local", req: true, half: true },
      { k: "date_text", label: "Date as shown on the site", ph: "Fri. Nov 13th, 2026", half: true, help: "Leave empty and we will fill it in for you." }, { k: "time_text", label: "Time as shown on the site", ph: "6PM WAT · 11AM CST", half: true },
      { k: "venue", label: "Where", half: true }, { k: "host", label: "Host", half: true }, { k: "scripture", label: "Scripture (optional)", ph: "Psalm 85:6" },
      { k: "flyer", label: "Flyer / poster", type: "image" }, { k: "description", label: "Description", type: "textarea" }, { k: "link", label: "Join link (Zoom / WhatsApp / registration)", type: "url", ph: "https://" },
      { k: "published", label: "Show on the website", type: "check" }];
    var o = modal(id ? "Edit event" : "Add an event", formHtml(F, v), (id ? '<button class="btn danger sm" id="del">Delete</button>' : "<span></span>") + '<div class="grp"><button class="btn ghost" id="cl">Cancel</button><button class="btn" id="sv" data-t="Save event">Save event</button></div>', { wide: true });
    $("#cl", o).onclick = closeModal;
    $("#sv", o).onclick = function () {
      var d = readForm(o);
      if (!d.title.trim() || !d.start_at || !d.end_at) return toast("Add a title, a start and an end time.", true);
      if (new Date(d.end_at) < new Date(d.start_at)) return toast("The end time is before the start time.", true);
      if (!d.date_text.trim()) d.date_text = autoDate(d.start_at);
      if (!d.time_text.trim()) d.time_text = autoTime(d.start_at);
      d.start_at = new Date(d.start_at).toISOString(); d.end_at = new Date(d.end_at).toISOString();
      var b = this; saveBtn(b, true, "Saving…");
      adm(id ? { r: "events", a: "update", id: id, data: d } : { r: "events", a: "create", data: d }).then(function (j) { saveBtn(b, false, "x"); if (j.error) return toast(j.error, true); closeModal(); toast("Saved. It shows on the website within a minute."); events(); refreshCounts(); });
    };
    if (id) $("#del", o).onclick = function () { if (!confirmDel("this event")) return; adm({ r: "events", a: "delete", id: id }).then(function (j) { if (j.error) return toast(j.error, true); closeModal(); toast("Deleted"); events(); }); };
  }

  /* ================= posts ================= */
  var PO = { rows: [] };
  function posts() {
    $("#main").innerHTML = head("Blog posts", "Articles and teachings shown on the Blog page.", '<button class="btn" id="add">+ Write a post</button>') + '<div class="list" id="list"></div>';
    $("#add").onclick = function () { editPost(null); };
    $("#list").onclick = function (e) { var c = e.target.closest("[data-id]"); if (c) editPost(+c.getAttribute("data-id")); };
    adm({ r: "posts", a: "list" }).then(function (j) {
      if (S.route !== "posts") return; if (j.error) { $("#list").innerHTML = '<div class="msg err">' + esc(j.error) + '</div>'; return; }
      PO.rows = j.rows;
      $("#list").innerHTML = j.rows.length ? j.rows.map(function (x) {
        return '<div class="row-card" data-id="' + x.id + '" tabindex="0"><div><h3>' + esc(x.title) + '</h3><div class="meta">' + esc(x.category) + " · " + esc(x.post_date) + " · " + esc(x.author) + '</div></div><span class="badge ' + (x.published ? "b-approved" : "b-draft") + '">' + (x.published ? "published" : "draft") + '</span>' + (x.excerpt ? '<div class="snip">' + esc(x.excerpt) + '</div>' : "") + '</div>';
      }).join("") : '<div class="card empty"><b>No posts written here yet</b>The articles already on the website stay as they are. Posts you write here appear next to them.</div>';
    });
  }
  function editPost(id) {
    var x = id ? PO.rows.filter(function (r) { return r.id === id; })[0] : { published: true, author: "Prophetic Intercession", category: "Teaching", post_date: new Date().toISOString().slice(0, 10) };
    var F = [{ k: "title", label: "Title", req: true }, { k: "post_date", label: "Date", type: "date", half: true }, { k: "category", label: "Category", half: true, ph: "Teaching, Events, Testimony…" },
      { k: "author", label: "Author" }, { k: "cover", label: "Cover photo", type: "image" }, { k: "excerpt", label: "Short summary (shown on cards)", type: "textarea", rows: 70 },
      { k: "body", label: "Article", type: "textarea", rows: 320, help: "Formatting: ## Heading · **bold** · *italic* · > quote or scripture · - list item · a YouTube link on its own line becomes a video · [text](https://link)." },
      { k: "published", label: "Published (untick to keep as a draft)", type: "check" }];
    if (id) F.splice(3, 0, { k: "slug", label: "Web address", help: "Only letters, numbers and dashes. Changing it breaks old shared links." });
    var o = modal(id ? "Edit post" : "Write a post", formHtml(F, x), (id ? '<button class="btn danger sm" id="del">Delete</button>' : "<span></span>") + '<div class="grp"><button class="btn ghost" id="cl">Cancel</button><button class="btn" id="sv" data-t="Save post">Save post</button></div>', { wide: true });
    $("#cl", o).onclick = closeModal;
    $("#sv", o).onclick = function () {
      var d = readForm(o); if (!d.title.trim()) return toast("Please add a title.", true);
      var b = this; saveBtn(b, true, "Saving…");
      adm(id ? { r: "posts", a: "update", id: id, data: d } : { r: "posts", a: "create", data: d }).then(function (j) { saveBtn(b, false, "x"); if (j.error) return toast(j.error, true); closeModal(); toast("Saved. It shows on the website within a minute."); posts(); refreshCounts(); });
    };
    if (id) $("#del", o).onclick = function () { if (!confirmDel("this post")) return; adm({ r: "posts", a: "delete", id: id }).then(function (j) { if (j.error) return toast(j.error, true); closeModal(); toast("Deleted"); posts(); }); };
  }

  /* ================= gallery ================= */
  var GA = { rows: [] };
  function gallery() {
    $("#main").innerHTML = head("Gallery", "Photos added here join the gallery and the home page photo strip.", '<button class="btn" id="add">+ Add photos</button><input type="file" id="files" accept="image/*" multiple hidden>') + '<div class="gg" id="gg"></div>';
    $("#add").onclick = function () { $("#files").click(); };
    $("#files").onchange = function () {
      var fs = Array.prototype.slice.call(this.files), n = 0; if (!fs.length) return; toast("Uploading " + fs.length + " photo" + (fs.length > 1 ? "s" : "") + "…");
      fs.reduce(function (p, f) { return p.then(function () { return uploadFile(f).then(function (url) { return adm({ r: "gallery", a: "create", data: { url: url, caption: f.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").slice(0, 80), published: true } }); }).then(function (j) { if (!j.error) n++; }).catch(function (er) { toast(er.message, true); }); }); }, Promise.resolve())
        .then(function () { toast(n + " photo" + (n === 1 ? "" : "s") + " added"); gallery(); refreshCounts(); });
    };
    $("#gg").onclick = function (e) { var b = e.target.closest("[data-a]"); if (!b) return; var id = +b.getAttribute("data-id"), x = GA.rows.filter(function (r) { return r.id === id; })[0];
      if (b.getAttribute("data-a") === "del") { if (!confirmDel("this photo")) return; adm({ r: "gallery", a: "delete", id: id }).then(function (j) { if (j.error) return toast(j.error, true); toast("Deleted"); gallery(); }); }
      else if (b.getAttribute("data-a") === "vis") adm({ r: "gallery", a: "update", id: id, data: { published: !x.published } }).then(function (j) { if (j.error) return toast(j.error, true); gallery(); });
      else if (b.getAttribute("data-a") === "cap") { var c = window.prompt("Caption for this photo:", x.caption); if (c === null) return; adm({ r: "gallery", a: "update", id: id, data: { caption: c } }).then(function (j) { if (j.error) return toast(j.error, true); gallery(); }); } };
    adm({ r: "gallery", a: "list" }).then(function (j) {
      if (S.route !== "gallery") return; if (j.error) { $("#gg").innerHTML = '<div class="msg err">' + esc(j.error) + '</div>'; return; }
      GA.rows = j.rows;
      $("#gg").innerHTML = j.rows.length ? j.rows.map(function (x) { return '<div class="gt' + (x.published ? "" : " off") + '"><img src="' + esc(imgSrc(x.url)) + '" alt="" loading="lazy"><div><b>' + esc(x.caption || "No caption") + '</b><div class="a"><button class="btn ghost sm" data-a="cap" data-id="' + x.id + '">Caption</button><button class="btn ghost sm" data-a="vis" data-id="' + x.id + '">' + (x.published ? "Hide" : "Show") + '</button><button class="btn danger sm" data-a="del" data-id="' + x.id + '">Delete</button></div></div></div>'; }).join("") : '<div class="card empty" style="grid-column:1/-1"><b>No photos added here yet</b>The existing website photos stay as they are. Add new ones with “Add photos”.</div>';
    });
  }

  /* ================= site notices ================= */
  function siteSettings() {
    $("#main").innerHTML = head("Site notices", "Small things you can change on the website without a developer.") + '<div id="sx"><div class="empty"><div class="spin" style="margin:auto"></div></div></div>';
    adm({ r: "settings", a: "get" }).then(function (j) {
      if (S.route !== "site") return; if (j.error) { $("#sx").innerHTML = '<div class="msg err">' + esc(j.error) + '</div>'; return; }
      var a = j.settings.announcement || { on: false, text: "", link: "" }, t = (j.settings.ticker || []).join("\n"), notify = j.settings.notify !== false, ib = j.settings.inbox || {};
      $("#sx").innerHTML =
        '<div class="card pad" style="margin-bottom:16px" id="s-ann"><h3>Announcement bar</h3><p class="muted" style="color:var(--muted)">A slim bar across the very top of every page — good for a live prayer session or a special service.</p>' +
        fld({ k: "on", label: "Show the announcement bar", type: "check" }, a.on) + fld({ k: "text", label: "Message", ph: "Join our 24-hour prayer stretch this Friday" }, a.text) + fld({ k: "link", label: "Link (optional)", ph: "events.html or https://…" }, a.link) +
        '<button class="btn" data-save="announcement">Save announcement</button></div>' +
        '<div class="card pad" style="margin-bottom:16px" id="s-tick"><h3>Scrolling ticker (home page)</h3><p style="color:var(--muted)">One line per message. Leave empty to keep the ticker that is already on the website.</p>' +
        fld({ k: "ticker", label: "Ticker messages", type: "textarea", rows: 150 }, t) + '<button class="btn" data-save="ticker">Save ticker</button></div>' +
        '<div class="card pad" id="s-not"><h3>Email alerts</h3><p style="color:var(--muted)">When someone sends a prayer request, message or testimony, email the team members who handle that inbox. The email only says that something new arrived — never the private details.</p>' +
        fld({ k: "notify", label: "Send email alerts to the team", type: "check" }, notify) + '<button class="btn" data-save="notify">Save</button></div>' +
        '<div class="card pad" style="margin-top:16px" id="s-inbox"><h3>Inbox email addresses</h3><p style="color:var(--muted)">Shared mailboxes that also get the alert when something new arrives. Leave a box empty to skip it.</p>' +
        fld({ k: "prayers", label: "Prayer requests", ph: "prayers@example.org" }, ib.prayers || "") + fld({ k: "testimonies", label: "Testimonies", ph: "testimonies@example.org" }, ib.testimonies || "") + fld({ k: "messages", label: "Messages & sign-ups (optional)", ph: "hello@example.org" }, ib.messages || "") +
        '<button class="btn" data-save="inbox">Save addresses</button></div>';
      $("#sx").onclick = function (e) {
        var b = e.target.closest("[data-save]"); if (!b) return; var key = b.getAttribute("data-save"), val;
        if (key === "announcement") { var c = b.parentNode; val = { on: $("[name=on]", c).checked, text: $("[name=text]", c).value, link: $("[name=link]", c).value }; if (val.on && !val.text.trim()) return toast("Type the message first.", true); }
        else if (key === "ticker") val = $("[name=ticker]", b.parentNode).value.split("\n");
        else if (key === "inbox") { var ic = b.parentNode; val = { prayers: $("[name=prayers]", ic).value, testimonies: $("[name=testimonies]", ic).value, messages: $("[name=messages]", ic).value }; }
        else val = $("[name=notify]", b.parentNode).checked;
        saveBtn(b, true); adm({ r: "settings", a: "set", key: key, value: val }).then(function (r) { saveBtn(b, false); toast(r.error || "Saved. Live on the website within a minute.", !!r.error); });
      };
    });
  }

  /* ================= team ================= */
  var TM = { rows: [] };
  function team() {
    $("#main").innerHTML = head("Team & access", "Add people and choose exactly which sections each one can use.", '<button class="btn" id="add">+ Add a team member</button>') + '<div class="list" id="list"></div>';
    $("#add").onclick = function () { editMember(null); };
    $("#list").onclick = function (e) {
      var b = e.target.closest("[data-a]"); if (!b) return; var id = b.getAttribute("data-id"), a = b.getAttribute("data-a"), m = TM.rows.filter(function (r) { return r.id === id; })[0];
      if (a === "edit") return editMember(id);
      if (a === "susp") return adm({ r: "staff", a: "update", id: id, status: m.status === "suspended" ? "active" : "suspended" }).then(function (j) { if (j.error) return toast(j.error, true); toast(m.status === "suspended" ? "Access restored" : "Access paused"); team(); });
      if (a === "inv") return adm({ r: "staff", a: "resend", id: id }).then(function (j) { inviteResult(j, m.email); });
      if (a === "reset") { if (!window.confirm("Reset the password for " + m.name + "? They will be signed out and asked to create a new password by email code.")) return; return adm({ r: "staff", a: "reset", id: id }).then(function (j) { inviteResult(j, m.email); team(); }); }
      if (a === "del") { if (!window.confirm("Remove " + m.name + " completely? They will lose all access.")) return; return adm({ r: "staff", a: "delete", id: id }).then(function (j) { if (j.error) return toast(j.error, true); toast("Removed"); team(); }); }
    };
    adm({ r: "staff", a: "list" }).then(function (j) {
      if (S.route !== "team") return; if (j.error) { $("#list").innerHTML = '<div class="msg err">' + esc(j.error) + '</div>'; return; }
      TM.rows = j.rows;
      $("#list").innerHTML = j.rows.map(function (m) {
        var self = m.id === S.user.id;
        return '<div class="card tcard"><div class="who"><b>' + esc(m.name || "(no name)") + '</b>' + (self ? '<span class="badge b-staff">you</span>' : "") + '<span class="badge b-' + m.role + '">' + (m.role === "super" ? "Super admin" : "Team member") + '</span><span class="badge b-' + m.status + '">' + (m.status === "invited" ? "waiting to create password" : m.status) + '</span></div><div class="em">' + esc(m.email) + (m.last_login ? " · last sign-in " + fmt(m.last_login) : "") + '</div>' +
          '<div class="perms">' + (m.role === "super" ? '<span class="perm all">Full access to everything</span>' : (m.permissions.length ? m.permissions.map(function (p) { return '<span class="perm">' + esc(PERM_LABEL[p] || p) + '</span>'; }).join("") : '<span class="perm" style="background:#fdeceb;color:#8a1c15">No sections yet</span>')) + '</div>' +
          '<div class="acts"><button class="btn sm" data-a="edit" data-id="' + m.id + '">Edit access</button>' + (m.status === "invited" ? '<button class="btn ghost sm" data-a="inv" data-id="' + m.id + '">Resend invite</button>' : "") +
          (self ? "" : '<button class="btn ghost sm" data-a="reset" data-id="' + m.id + '">Reset password</button><button class="btn ghost sm" data-a="susp" data-id="' + m.id + '">' + (m.status === "suspended" ? "Restore access" : "Pause access") + '</button><button class="btn danger sm" data-a="del" data-id="' + m.id + '">Remove</button>') + '</div></div>';
      }).join("");
    });
  }
  function inviteResult(j, email) {
    if (j.error) return toast(j.error, true);
    if (j.emailed) return toast("Invitation emailed to " + email);
    modal("Invitation not emailed", '<div class="msg info">We could not send the email automatically (' + esc(j.mailError || "email is not set up") + ').</div><p>Please send them this link yourself. They open it, enter <b>' + esc(email) + '</b>, and create their password.</p><div class="say">' + esc(j.link) + '</div>', '<span></span><button class="btn" id="ok">Done</button>').querySelector("#ok").onclick = closeModal;
  }
  function editMember(id) {
    var m = id ? TM.rows.filter(function (r) { return r.id === id; })[0] : { role: "staff", permissions: [] };
    var self = id && id === S.user.id;
    var perms = Object.keys(PERM_LABEL).map(function (p) { return '<label class="check"><input type="checkbox" name="p_' + p + '"' + (m.permissions.indexOf(p) > -1 ? " checked" : "") + '><span>' + esc(PERM_LABEL[p]) + '<small>' + esc(PERM_HELP[p]) + '</small></span></label>'; }).join("");
    var o = modal(id ? "Edit " + (m.name || "team member") : "Add a team member",
      fld({ k: "name", label: "Full name", req: true }, m.name) + (id ? '<div class="field"><label>Email</label><div>' + esc(m.email) + '</div></div>' : fld({ k: "email", label: "Email address", type: "email", req: true, help: "They will get an invitation here and create their own password." })) +
      (self ? "" : fld({ k: "role", label: "Role", type: "select", opts: [["staff", "Team member — only the sections ticked below"], ["super", "Super admin — full access, can manage the team"]] }, m.role)) +
      '<div id="pbox"><div class="field" style="margin-bottom:4px"><label>What can they access?</label></div><div class="presets">' + PRESETS.map(function (p, i) { return '<button type="button" class="chip" data-preset="' + i + '">' + esc(p[0]) + '</button>'; }).join("") + '<button type="button" class="chip" data-preset="-1">Clear</button></div><div class="perm-grid">' + perms + '</div></div>',
      '<span></span><div class="grp"><button class="btn ghost" id="cl">Cancel</button><button class="btn" id="sv" data-t="' + (id ? "Save changes" : "Add & send invitation") + '">' + (id ? "Save changes" : "Add &amp; send invitation") + '</button></div>', { wide: true });
    function syncRole() { var r = $("[name=role]", o); var box = $("#pbox", o); if (r) box.style.display = r.value === "super" ? "none" : ""; if (self && m.role === "super") box.style.display = "none"; }
    var rs = $("[name=role]", o); if (rs) rs.onchange = syncRole; syncRole();
    o.addEventListener("click", function (e) {
      var c = e.target.closest("[data-preset]"); if (!c) return; var i = +c.getAttribute("data-preset"), set = i < 0 ? [] : PRESETS[i][1];
      Object.keys(PERM_LABEL).forEach(function (p) { $("[name=p_" + p + "]", o).checked = set.indexOf(p) > -1; });
    });
    $("#cl", o).onclick = closeModal;
    $("#sv", o).onclick = function () {
      var d = readForm(o), list = Object.keys(PERM_LABEL).filter(function (p) { return d["p_" + p]; });
      if (!String(d.name || "").trim()) return toast("Please add their name.", true);
      var role = self ? m.role : d.role;
      if (role !== "super" && !list.length && !window.confirm("No sections are ticked, so they will be able to sign in but see nothing. Continue?")) return;
      var b = this; saveBtn(b, true, "Saving…");
      var body = id ? { r: "staff", a: "update", id: id, name: d.name, permissions: list } : { r: "staff", a: "create", name: d.name, email: d.email, role: role, permissions: list };
      if (id && !self) body.role = role;
      adm(body).then(function (j) { saveBtn(b, false, "x"); if (j.error) return toast(j.error, true); closeModal(); if (!id) inviteResult(j, d.email); else toast("Access updated"); team(); });
    };
  }

  /* ================= activity + account ================= */
  function activity() {
    $("#main").innerHTML = head("Activity log", "What has been done in the dashboard, and by whom (latest 300).") + '<div class="tw"><table class="t log"><thead><tr><th>When</th><th>Who</th><th>What</th><th>Details</th></tr></thead><tbody id="tb"><tr><td colspan="4" class="empty">Loading…</td></tr></tbody></table></div>';
    adm({ r: "activity" }).then(function (j) { if (S.route !== "activity") return; $("#tb").innerHTML = j.rows ? j.rows.map(function (x) { return '<tr><td>' + fmt(x.created_at) + '</td><td>' + esc(x.staff_email) + '</td><td>' + esc(x.action) + '</td><td>' + esc(x.detail) + '</td></tr>'; }).join("") : '<tr><td colspan="4">' + esc(j.error || "") + '</td></tr>'; });
  }
  function account() {
    $("#main").innerHTML = head("My account", S.user.email) +
      '<div class="card pad" style="margin-bottom:16px;max-width:560px"><h3>Your name</h3>' + fld({ k: "name", label: "Name shown in the dashboard" }, S.user.name) + '<button class="btn" id="sn">Save name</button></div>' +
      '<div class="card pad" style="max-width:560px"><h3>Change password</h3><div id="pm"></div>' + fld({ k: "cur", label: "Current password", type: "password" }) + fld({ k: "np", label: "New password", type: "password", help: "At least 10 characters, with letters and numbers." }) + fld({ k: "np2", label: "Confirm new password", type: "password" }) + '<button class="btn" id="sp">Change password</button></div>';
    $("#sn").onclick = function () { api("/api/auth", { action: "profile", name: $("[name=name]").value }).then(function (j) { if (j.user) { S.user = j.user; renderShell(); toast("Saved"); } else toast(j.error || "Failed", true); }); };
    $("#sp").onclick = function () {
      if ($("[name=np]").value !== $("[name=np2]").value) return toast("The two new passwords do not match.", true);
      api("/api/auth", { action: "change", current: $("[name=cur]").value, password: $("[name=np]").value }).then(function (j) { if (j.ok) { toast("Password changed"); $$("input[type=password]").forEach(function (i) { i.value = ""; }); } else toast(j.error || "Failed", true); });
    };
  }

  /* ================= start ================= */
  api("/api/auth", { action: "me" }).then(function (j) { if (j.user) enter(j.user); else showLogin(); });
})();
