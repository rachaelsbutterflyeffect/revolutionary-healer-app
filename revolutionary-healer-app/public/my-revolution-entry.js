/* Dec 12 2026: guided tour Stop 3 on the app Home ("These are your tools."). Only loaded here, so only for My Revolution allowlisted members. */
(function () { try { var s = document.createElement("script"); s.src = "/my-revolution-tour-home.js"; s.defer = true; document.body.appendChild(s); } catch (e) {} })();
/* My Revolution starting point (Dec 11 2026). Loaded only when /api/features says myRevolution (MY_REVOLUTION_ASSESSMENT).
   For those members, opening the Revolution tab goes straight to the approved My Revolution welcome page (/myrev/home.html: the butterfly
   intro, then Begin My Revolution into the assessment; the dashboard once a Revolution is confirmed). The page is served only to a verified
   signed-in session (server gate). If that page can't be opened, the old Revolution tab is shown unchanged. Nothing is deleted.
   Usage tracker: my_revolution entry_view (the tab was opened). */
(function (win, doc) {
  "use strict";
  if (win.__myrevGo) return;
  win.__myrevGo = true;
  var target = "/myrev/home.html";
  var busy = false;
  function tr(step) { try { if (win.rhActivity && win.rhActivity.myRevolution) win.rhActivity.myRevolution(step, { id: "rev-tab" }); } catch (e) {} }
  function flush() { try { win.rhActivity && win.rhActivity.flush && win.rhActivity.flush(true); } catch (e) {} }
  // Speed (Dec 12 2026): as soon as this file loads, quietly fetch the My Revolution welcome page and the files it uses into the browser's own cache
  // (they are cached privately, see app/myrev route), so tapping Revolution only has to open what is already there. Low priority, once, skipped on Data Saver.
  var warmed = false;
  function warm() {
    if (warmed) return; warmed = true;
    try { var cn = navigator.connection; if (cn && cn.saveData) return; } catch (e) {}
    var opts = { credentials: "same-origin", priority: "low" };
    function files(html) {
      var out = [], re = /(?:src|href)="([^"]+\.(?:js|css)(?:\?[^"]*)?)"/g, m;
      while ((m = re.exec(html))) { if (!/^(https?:)?\/\//.test(m[1]) && m[1].charAt(0) !== "/") out.push("/myrev/" + m[1]); }
      return out;
    }
    function page(url) {
      return fetch(url, opts).then(function (r) { return r.ok ? r.text() : ""; }).then(files).catch(function () { return []; });
    }
    Promise.all([page(target), page("/myrev/index.html")]).then(function (lists) {
      var seen = {}, queue = [];
      lists.forEach(function (l) { l.forEach(function (u) { if (!seen[u]) { seen[u] = 1; queue.push(u); } }); });
      var n = 0;
      (function next() { var u = queue[n++]; if (!u) return; fetch(u, opts).then(function (r) { return r.arrayBuffer(); }).catch(function () {}).then(next); })();
      (function next2() { var u = queue[n++]; if (!u) return; fetch(u, opts).then(function (r) { return r.arrayBuffer(); }).catch(function () {}).then(next2); })();
    });
  }
  function warmSoon() { setTimeout(warm, 400); }

  function go() {
    if (busy || doc.body.getAttribute("data-rf") !== "rev") return;
    busy = true;
    doc.body.classList.remove("myrev-fallback");
    // keep the butterfly screen up (the app's tab switch) until the welcome page takes over, so there is no blank or old Revolution tab in between
    var held = false;
    try { if (win.rfBfHold) { win.rfBfHold(); held = true; } } catch (e) {}
    fetch(target, { credentials: "same-origin" }).then(function (r) {
      if (!r || !r.ok) throw new Error("not available");
      tr("entry_view"); flush();
      win.location.replace(target);
      // Safety fallback: if this page is still showing a few seconds later (the new page never opened), take the loading screen down.
      setTimeout(function () { if (doc.visibilityState !== "hidden") release(); }, 6000);
    }).catch(function () {
      doc.body.classList.add("myrev-fallback"); // page not available: show the old tab as it is
      try { if (held && win.rfBfRelease) win.rfBfRelease(); } catch (e) {}
    });
  }
  // Dec 13 2026 (Rachael): sometimes tapping Revolution left the butterfly loading screen up.
  // Coming back to the app with the phone's back swipe can restore this page exactly as it was left, with the
  // loading screen still held and "busy" still set, so the next tap did nothing. Reset both when the page comes back.
  function release() {
    busy = false;
    try { if (win.rfBfHold && win.rfBfRelease) { for (var i = 0; i < 3; i++) win.rfBfRelease(); } } catch (e) {}
  }
  win.addEventListener("pageshow", function (e) { if (e.persisted) release(); });
  win.addEventListener("pagehide", function () { busy = false; });
  function watch() {
    if (doc.body.getAttribute("data-rf") === "rev") go(); else busy = false;
  }
  if (win.MutationObserver) new MutationObserver(watch).observe(doc.body, { attributes: true, attributeFilter: ["data-rf"] });
  watch();
  warmSoon();
})(window, document);
