/* Index page: upgrade popup, new-member popup, and the universal assessment. Mock-up only. */
(function (win, doc) {
  "use strict";
  var EMAIL = win.MYREV_LIVE ? win.MYREV_LIVE.email : "mock-new@example.com"; // one universal assessment: new and existing members get the same path
  var ann = doc.getElementById("mm-ann"), nw = doc.getElementById("mm-new");
  var loaded = false;
  function hash() { return (win.location.hash || "").replace("#", "").split("?")[0]; }

  function stashConfirmed() {
    // Retake: keep the old Revolution for the homepage until a new one is confirmed.
    try {
      var k = win.MM.REC_KEY, r = JSON.parse(win.localStorage.getItem(k) || "null");
      if (r && r.status === "confirmed") { win.localStorage.setItem("mm_prev_rec", JSON.stringify(r)); win.localStorage.removeItem(k); }
    } catch (e) {}
  }
  function showPopup(which) {
    win.MM.inAssessment = false;
    ann.hidden = which !== "ann"; nw.hidden = which !== "new";
    doc.documentElement.classList.remove("mr-open");
    var f = doc.getElementById("mr-flow"); if (f) { f.hidden = true; }
    win.MM.refreshBar();
  }
  function startAssessment() {
    win.MM.inAssessment = true;
    ann.hidden = true; nw.hidden = true;
    stashConfirmed();
    if (!win.MYREV_LIVE) { try { win.localStorage.setItem("rh_member_email", EMAIL); win.localStorage.setItem("rh_member_login_at", String(Date.now())); } catch (e) {} }
    win.RH_EMAIL = EMAIL;
    doc.body.setAttribute("data-rf", "rev");
    win.MM.refreshBar();
    if (win.__rfMyRev) { var t0 = 0; (function w() { if (win.rfMyRevolutionOpen) win.rfMyRevolutionOpen(); else if (++t0 < 40) setTimeout(w, 150); })(); return; }
    var s = doc.createElement("script");
    s.src = "rf-myrev.js?v=" + win.MM.V;
    s.onload = function () {
      var tries = 0;
      (function wait() {
        if (win.rfMyRevolutionOpen) { setTimeout(function () { win.rfMyRevolutionOpen(); }, 350); return; }
        if (++tries < 40) setTimeout(wait, 150);
      })();
    };
    doc.body.appendChild(s);
  }
  win.MM.startAssessment = startAssessment;
  // Preview a cinematic transition directly: #t1 … #t4 (uses saved Mind & Body answers, or example data). Saves nothing.
  function startPreview(n) {
    win.MM.previewCine = n; win.MM.inAssessment = true;
    ann.hidden = true; nw.hidden = true;
    if (!win.MYREV_LIVE) { try { win.localStorage.setItem("rh_member_email", EMAIL); } catch (e) {} }
    win.RH_EMAIL = EMAIL;
    doc.body.setAttribute("data-rf", "rev");
    var s = doc.createElement("script"); s.src = "rf-myrev.js?v=" + win.MM.V; doc.body.appendChild(s);
  }

  doc.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-mm]"); if (!b) return;
    var a = b.getAttribute("data-mm");
    if (a === "begin") { e.preventDefault(); win.history.replaceState(null, "", "#assessment"); startAssessment(); }
    if (a === "later") { e.preventDefault(); win.MM.goHome("notset"); }
  });
  // Back arrow / browser back from the first assessment screen: show the upgrade page without reloading.
  win.MM.showUpgrade = function () {
    win.MM.previewCine = 0;
    if (hash() && hash() !== "ann") { try { win.history.replaceState({ mmStep: "upgrade" }, "", win.location.pathname + win.location.search); } catch (e) {} }
    showPopup("ann");
  };
  win.addEventListener("hashchange", function () {
    var h = hash();
    if (/^t[0-4]$/.test(h) || h === "reveal" || win.MM.previewCine || win.MM.previewMoment) { win.location.reload(); return; }
    if (h === "assessment") { if (!win.MM.inAssessment) startAssessment(); }
    else if (win.MM.inAssessment) { win.location.reload(); }
    else showPopup(h === "new" ? "new" : "ann");
  });

  var h = hash();
  if (/^t[0-4]$/.test(h)) startPreview(h === "t0" ? "w" : Number(h.slice(1)));
  else if (h === "reveal") { startPreview(0); win.MM.previewCine = 0; win.MM.previewMoment = true; }
  else if (h === "assessment") startAssessment(); else showPopup(h === "new" ? "new" : "ann");
})(window, document);
