/* Mock-up only: hidden debug view of the subcategory result. Open with ?debug=1 or the ☰ menu item "Debug: subcategories". Never shown to members otherwise. */
(function (win, doc) {
  "use strict";
  function readResults() {
    var out = { taxonomy: null, from: "" };
    try { var r = JSON.parse(win.localStorage.getItem("mm_app_results") || "null"); if (r && r.taxonomy) { out.reco = r.reco || null; out.taxonomy = r.taxonomy; out.from = "mm_app_results (saved by Begin My Revolution)"; } } catch (e) {}
    try {
      var s = JSON.parse(win.localStorage.getItem("rh_myrev_mock-new@example.com") || "null");
      if (s && s.state && s.state.taxonomy) {
        if (!out.taxonomy || String(s.state.taxonomy.at || "") >= String(out.taxonomy.at || "")) { out.taxonomy = s.state.taxonomy; out.from = "assessment state"; }
      }
    } catch (e) {}
    return out;
  }
  function esc(t) { return String(t == null ? "" : t).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function render() {
    var d = readResults(), tx = d.taxonomy;
    var h = '<div class="dbg-top"><b>Debug: subcategory result</b><button type="button" data-dbg-close aria-label="Close">×</button></div>';
    if (!tx) { h += '<p class="dbg-empty">No subcategory result saved yet. Finish the assessment to the reveal screen, or tap Begin My Revolution.</p>'; }
    else {
      h += '<p class="dbg-src">Source: ' + esc(d.from) + ' · ' + esc(tx.at || "") + '</p>';
      h += '<p class="dbg-line"><b>Main path:</b> ' + esc(tx.path_primary) + ' · <b>Selected:</b> ' + esc((tx.paths_selected || []).join(", ")) + '</p>';
      if (tx.mb) {
        var m = tx.mb;
        h += '<div class="dbg-card"><p class="dbg-h">' + esc(m.categoryName || "Mind & Body") + ' Revolution <span>(' + (m.category === "spiritual-gifts" ? "rf-sg.js" : "rf-mb.js") + ')</span></p><dl>';
        h += '<dt>Main focus</dt><dd>' + esc(m.primary) + ' · ' + esc(m.primaryName) + ' · “' + esc(m.title) + '”' + (m.firstPick !== m.primary ? ' (first pick was ' + esc(m.firstPick) + ')' : '') + '</dd>';
        h += '<dt>Suggested switch</dt><dd>' + esc(m.suggested || "none") + '</dd>';
        h += '<dt>Outside influences (backend only)</dt><dd>' + (m.influences || []).map(function (f) { return esc(f.categoryName) + ': ' + (f.status === "confirmed" ? esc(f.rating + '/4 · ' + f.response + (f.subcategory ? ' [' + f.subcategory + ']' : '')) + '<br><small>' + esc((f.description || []).join("; ")) + (f.mbAreas.length ? ' · areas ' + esc(f.mbAreas.join(", ")) : '') + (f.patterns.length ? ' · patterns ' + esc(f.patterns.join(", ")) : '') + (f.droppedPatterns && f.droppedPatterns.length ? ' · dropped (said no) ' + esc(f.droppedPatterns.join(", ")) : '') + '</small>' : esc(f.status)); }).join("<br>") + '</dd>';
        h += '<dt>Supporting focus</dt><dd>' + (m.support ? esc(m.support.categoryName + " · " + m.support.name) : "none") + '</dd>';
        h += '<dt>Second path</dt><dd>' + esc(m.secondaryCategory || "none") + '</dd>';
        h += '<dt>Patterns shown</dt><dd>' + esc((m.shownPatterns || []).join(", ") || "none") + '</dd>';
        h += '<dt>Patterns confirmed</dt><dd>' + esc((m.patterns || []).join(", ") || "none") + '</dd>';
        h += '<dt>Patterns rejected</dt><dd>' + esc((m.rejectedPatterns || []).join(", ") || "none") + '</dd>';
        h += '<dt>Confirmed</dt><dd>' + esc((m.confirmed || []).join(", ") || "none") + '</dd>';
        h += '<dt>Said no to</dt><dd>' + esc((m.rejected || []).join(", ") || "none") + '</dd>';
        h += '<dt>Scores</dt><dd>' + (m.ranking || []).map(function (k) { return esc(k) + " " + m.scores[k]; }).join(" · ") + '</dd>';
        h += '<dt>Indicators</dt><dd>' + (m.indicators || []).map(function (i) { return esc(i.label); }).join("<br>") + '</dd>';
        h += '<dt>Recommended</dt><dd>' + (m.activations || []).map(function (a) { return esc(a.name); }).join(", ") + '<br><small>First step: ' + esc(m.firstStep && m.firstStep.line) + '</small></dd>';
        if (win.RH_RECO) { var RB = win.RH_RECO.rank(m); h += '<dt>System B weights</dt><dd>focus ' + Math.round(RB.weights.primary) + ' · influences ' + Math.round(RB.weights.influence) + ' · patterns ' + Math.round(RB.weights.pattern) + '</dd>';
          h += '<dt>System B ranking (top 12, DRAFT tags)</dt><dd>' + RB.ranking.slice(0, 12).map(function (r, i) { return (i + 1) + '. ' + esc(r.title) + ' <b>' + r.score + '</b> <small>(focus ' + r.P + ', influence ' + r.I + (r.influence ? ' ' + esc(r.influence.key) : '') + ', pattern ' + r.T + (r.pattern ? ' ' + esc(r.pattern) : '') + '; ' + esc(r.driver) + (r.rejectedHeldBack.length ? '; held back: said no to ' + esc(r.rejectedHeldBack.join(", ")) : '') + ')</small>'; }).join("<br>") + '</dd>';
          var SD = win.RH_RECO.said.load(), SI = win.RH_RECO.said.ids(SD);
          h += '<dt>Member said (mock stand-in)</dt><dd><small>No chat bot is connected. Type what a member might say; matching themes nudge the order of future weeks. It never changes the Revolution.</small><br>' +
            '<input id="dbg-said" type="text" maxlength="300" placeholder="e.g. I can’t stop overthinking at night" style="width:100%;box-sizing:border-box;margin:6px 0;padding:8px;border:1px solid #888;border-radius:8px;font:inherit"> ' +
            '<button type="button" id="dbg-said-add">Add</button> <button type="button" id="dbg-said-clear">Clear</button><br>' +
            (SD.length ? SD.map(function (x) { return '“' + esc(x.text) + '” → ' + (x.themes.length ? esc(x.themes.join(", ")) : 'no theme matched'); }).join("<br>") : '<small>Nothing said yet.</small>') + '</dd>';
          var LG = []; try { LG = JSON.parse(win.localStorage.getItem("mm_daily_logs") || "[]"); } catch (e) {}
          var SG = win.RH_RECO.checkinSignal(LG, (m.indicators || []).map(function (i) { return i.id; }));
          h += '<dt>Daily check-in signal</dt><dd>' + (SG.enough ? Object.keys(SG.trends).map(function (k) { return esc(k) + ' ' + esc(SG.trends[k]); }).join(" · ") || "no indicator answers yet" : esc(SG.count + " check-ins in the last 14 days. Needs 5 before it adjusts anything.")) + '</dd>';
          var RQ = win.RH_RECO.plan(m).queue; /* rebuilt now, with anything she said */ if (RQ.length) h += '<dt>Weekly order (weeks 1–3 tight · 4–8 wider · 9–12 callbacks)</dt><dd>' + RQ.map(function (x) { return 'Week ' + x.week + ': ' + (x.callback ? '(callback) ' : '') + esc(x.title) + '<br><small>' + esc(x.why) + ' · ' + esc(x.backend) + '</small>'; }).join("<br>") + '</dd>'; }
        h += '<dt>Evidence</dt><dd>' + (m.evidence || []).map(function (e) { return esc(e.key) + ' +' + e.points + ' <small>(' + esc(e.kind) + ', ' + esc(e.question) + ': “' + esc(e.answer) + '”)</small>'; }).join("<br>") + '</dd></dl></div>';
      }
      (tx.paths || []).forEach(function (p) {
        h += '<div class="dbg-card"><p class="dbg-h">' + esc(p.pathLabel) + ' <span>(' + esc(p.role === "first" ? "first path" : "also picked") + ')</span></p>';
        h += '<dl><dt>Subcategory</dt><dd>' + esc(p.subcategory) + ' · ' + esc(p.subcategoryName) + '</dd>';
        h += '<dt>Reveal title for it</dt><dd>' + esc(p.revealTitle) + '</dd>';
        h += '<dt>Micro-tag</dt><dd>' + (p.microTag ? esc(p.microTag.question + ":" + p.microTag.chip) + ' · “' + esc(p.microTag.text) + '”' : "none") + '</dd>';
        h += '<dt>Chosen by</dt><dd>' + esc(p.source) + '</dd>';
        h += '<dt>Scores</dt><dd>' + Object.keys(p.scores || {}).map(function (c) { return esc(c) + " " + (Math.round(p.scores[c] * 10) / 10); }).join(" · ") + '</dd>';
        h += '<dt>Raw chips</dt><dd>' + ((p.chips || []).length ? p.chips.map(function (c) { return '“' + esc(c.text) + '” <small>(' + esc(c.question) + (c.points && c.points.length ? "; " + esc(c.points.join(", ")) : "") + ')</small>'; }).join("<br>") : "none") + '</dd>';
        h += '<dt>Typed words</dt><dd>' + ((p.typed || []).length ? p.typed.map(function (t) { return '“' + esc(t.text) + '”'; }).join("<br>") : "none") + '</dd>';
        h += '<dt>Activation</dt><dd>' + ((p.activations || []).map(function (a) { return esc(a.name); }).join(", ") || "none") + '</dd>';
        h += '<dt>Check-in</dt><dd>' + esc(p.checkIn) + '</dd></dl></div>';
      });
    }
    return h;
  }
  function open() {
    var el = doc.getElementById("dbg-panel");
    if (!el) { el = doc.createElement("div"); el.id = "dbg-panel"; doc.body.appendChild(el); }
    el.innerHTML = render(); el.hidden = false;
    el.querySelector("[data-dbg-close]").onclick = function () { el.hidden = true; };
    var ad = el.querySelector("#dbg-said-add"), cl = el.querySelector("#dbg-said-clear");
    if (ad) ad.onclick = function () { var v = el.querySelector("#dbg-said").value; if (win.RH_RECO && v.trim()) { win.RH_RECO.said.add(v); open(); } };
    if (cl) cl.onclick = function () { win.RH_RECO.said.clear(); open(); };
  }
  win.MM = win.MM || {}; win.MM.openDebug = open;
  if (/[?&]debug=1(&|$)/.test(win.location.search)) { if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", open); else open(); }
})(window, document);
