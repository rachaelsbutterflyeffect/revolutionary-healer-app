/* The mock-up bar: flag + jump links. Mock-up only. */
(function (win, doc) {
  var V = "20261211zf";
  var steps = [
    ["Upgrade", "index.html?v=" + V, "ann"],
    ["New", "index.html?v=" + V + "#new", "new"],
    ["Assessment", "index.html?v=" + V + "#assessment", "assessment"],
    ["Home", "home.html?v=" + V, "home"],
    ["Daily", "daily-checkin.html?v=" + V, "daily"],
    ["Home Screen step", "add-to-phone.html?v=" + V, "addphone"],
    ["Later", "home.html?v=" + V + "#notset", "notset"]
  ];
  win.MM = win.MM || {};
  win.MM.V = V;
  win.MM.today = function () {
    var d = new Date();
    try { var o = new URLSearchParams(win.location.search).get("today");
      if (o === "reset") { try { win.sessionStorage.removeItem("mm_today"); } catch (e) {} o = null; }
      else if (o && /^\d{4}-\d{2}-\d{2}$/.test(o)) { try { win.sessionStorage.setItem("mm_today", o); } catch (e) {} }
      else { try { o = win.sessionStorage.getItem("mm_today"); } catch (e) {} } if (o && /^\d{4}-\d{2}-\d{2}$/.test(o)) { var p = o.split("-").map(Number); d = new Date(p[0], p[1] - 1, p[2]); } } catch (e) {}
    var z = function (n) { return (n < 10 ? "0" : "") + n; };
    return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate());
  };
  win.MM.page = function () { return doc.documentElement.getAttribute("data-mm") || ""; };
  win.MM.here = function () {
    var p = win.MM.page(), h = (win.location.hash || "").replace("#", "");
    if (p === "index") return h === "new" ? "new" : (h === "assessment" || win.MM.inAssessment) ? "assessment" : "ann";
    if (p === "home") return h === "notset" ? "notset" : "home";
    return p;
  };
  function isLight() { return doc.documentElement.getAttribute("data-mm-theme") === "light"; }
  function build() {
    if (win.MYREV_LIVE) return; // live app: no mock-up menu
    var bar = doc.getElementById("mm-bar");
    if (!bar) { bar = doc.createElement("div"); bar.id = "mm-bar"; bar.className = "mm-bar"; doc.body.insertBefore(bar, doc.body.firstChild); }
    var now = win.MM.here();
    bar.innerHTML = '<button type="button" class="mm-fab" data-mm-fab aria-label="Mock-up menu" aria-expanded="' + (bar.classList.contains("mm-open") ? "true" : "false") + '">☰</button>' +
      '<div class="mm-menu"><span class="mm-flag">Mock-up only · Not live · Example data</span><nav class="mm-links" aria-label="Jump to a step">' +
      steps.map(function (s) { return '<a href="' + s[1] + '"' + (s[2] === now ? ' class="on"' : "") + ">" + s[0] + "</a>"; }).join("") +
      ((doc.getElementById("dbg-panel") || win.MM.openDebug) && /[?&]debug=1(&|$)/.test(location.search) ? '<a href="#" data-mm-debug>Debug: subcategories</a>' : "") +
      '<a href="#" class="mm-theme" data-mm-theme-toggle aria-label="' + (isLight() ? "Switch to dark colours" : "Switch to light colours") + '" title="' + (isLight() ? "Dark" : "Light") + '">' + (isLight() ? "☾" : "☀") + "</a></nav></div>";
    var fab = bar.querySelector("[data-mm-fab]");
    fab.addEventListener("click", function (e) { e.stopPropagation(); var o = (function(){ var o = bar.classList.toggle("mm-open"); doc.documentElement.classList.toggle("mm-menu-open", o); return o; })(); fab.setAttribute("aria-expanded", o ? "true" : "false"); });
    if (!bar.getAttribute("data-mm-bound")) {
      bar.setAttribute("data-mm-bound", "1");
      doc.addEventListener("click", function (e) { if (!bar.contains(e.target)) { bar.classList.remove("mm-open"); doc.documentElement.classList.remove("mm-menu-open"); var f = bar.querySelector("[data-mm-fab]"); if (f) f.setAttribute("aria-expanded", "false"); } });
    }
    var dg = bar.querySelector("[data-mm-debug]");
    if (dg) dg.addEventListener("click", function (e) { e.preventDefault(); bar.classList.remove("mm-open"); if (win.MM.openDebug) win.MM.openDebug(); });
    var tg = bar.querySelector("[data-mm-theme-toggle]");
    if (tg) tg.addEventListener("click", function (e) {
      e.preventDefault(); var next = isLight() ? "dark" : "light";
      try { win.localStorage.setItem("mm_theme", next); } catch (er) {}
      if (next === "light") doc.documentElement.setAttribute("data-mm-theme", "light"); else doc.documentElement.removeAttribute("data-mm-theme");
      build();
    });
  }
  win.MM.refreshBar = build;
  win.MM.href = function (page, hash) { return page + "?v=" + V + (hash ? "#" + hash : ""); };
  win.MM.REC_KEY = win.MYREV_LIVE ? win.MYREV_LIVE.recKey : "mr_mock_rec_mock-new@example.com";
  win.MM.getRec = function () {
    try { var r = JSON.parse(win.localStorage.getItem(win.MM.REC_KEY) || "null"); if (r && r.status === "confirmed" && r.revolution) return r; } catch (e) {}
    try { var p = JSON.parse(win.localStorage.getItem("mm_prev_rec") || "null"); if (p && p.status === "confirmed" && p.revolution) return p; } catch (e) {}
    return null;
  };
  win.MM.goHome = function (mode) {
    var go = function () { win.location.href = win.MM.href("home.html", mode === "notset" ? "notset" : ""); };
    var f = doc.getElementById("mr-flow");
    if (f) f.classList.add("mr-leave");
    setTimeout(go, f ? 380 : 0);
  };
  function syncName() { var n = ""; try { n = win.localStorage.getItem("mm_first_name") || ""; } catch (e) {} if (!n) return; doc.querySelectorAll("[data-mm-name]").forEach(function (el) { el.textContent = n; }); }
  win.MM.syncName = syncName;
  win.addEventListener("hashchange", function () { build(); syncName(); });
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", function () { build(); syncName(); }); else { build(); syncName(); }
})(window, document);
