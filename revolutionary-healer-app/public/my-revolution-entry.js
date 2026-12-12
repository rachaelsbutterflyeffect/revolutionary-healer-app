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
  function go() {
    if (busy || doc.body.getAttribute("data-rf") !== "rev") return;
    busy = true;
    doc.body.classList.remove("myrev-fallback");
    fetch(target, { credentials: "same-origin", cache: "no-store" }).then(function (r) {
      if (!r || !r.ok) throw new Error("not available");
      tr("entry_view"); flush();
      win.location.replace(target);
    }).catch(function () {
      doc.body.classList.add("myrev-fallback"); // page not available: show the old tab as it is
    });
  }
  function watch() {
    if (doc.body.getAttribute("data-rf") === "rev") go(); else busy = false;
  }
  if (win.MutationObserver) new MutationObserver(watch).observe(doc.body, { attributes: true, attributeFilter: ["data-rf"] });
  watch();
})(window, document);
