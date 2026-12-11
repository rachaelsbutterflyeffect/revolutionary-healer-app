/* Spiritual Gifts recommendations on the My Revolution tab (MY_REVOLUTION_ASSESSMENT).
 * Loaded by rf-myrev.js only when it needs it. Nothing here names an activation: the slugs come from rf-sg-config.js and
 * the title, cover and recording come from the member library (window.ACTIVATION_DETAILS) every time this paints,
 * so an activation added to the library later appears with no change here.
 *   payload(answers)  -> { focus, confirmedPatterns, recommended } to save with the Revolution, or null (not a Spiritual Gifts path)
 *   paint(el, rev)    -> adds "Recommended for you" to the dashboard card; rebuilt from the saved focus and patterns
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root && root.document) root.RF_SG_RECO = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";
  function CFG() { return root.RF_SG_CONFIG || (typeof require === "function" ? require("./rf-sg-config.js") : null); }
  function ENG() { return root.RH_SG || (typeof require === "function" ? require("./rf-sg.js") : null); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function clip(s, n) { s = String(s || "").replace(/\s+/g, " ").trim(); return s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : s; }

  // What to save with the Revolution. Only when the member went through the Spiritual Gifts questions.
  function payload(answers, details) {
    var E = ENG(); if (!E || !answers || !answers.mb_struggle || !answers.mb_struggle.sel || !answers.mb_struggle.sel.length) return null;
    var r = E.result(answers, { details: details });
    return { focus: r.primary, confirmedPatterns: (r.patternInfo || []).map(function (p) { return p.id; }), recommended: (r.activations || []).map(function (x) { return x.slug; }) };
  }

  // The picks for a saved Revolution, read from the library right now. Falls back to the saved slugs when the focus was not saved.
  function picks(rev, details) {
    var C = CFG(); if (!C || !rev) return [];
    if (rev.focus) return C.assemble({ primary: rev.focus, patterns: rev.confirmedPatterns || [] }, details);
    return (rev.recommended || []).map(function (s) { return C.resolve(s, details); }).filter(Boolean);
  }

  function html(list) {
    return '<p class="mr-dash-l">Recommended for you</p><div class="mr-sg-list">' + list.map(function (x) {
      return '<button type="button" class="mr-sg-card" data-sg-slug="' + esc(x.slug) + '">' +
        (x.cover ? '<img class="mr-sg-img" alt="" loading="lazy" onerror="this.remove()" src="' + esc(x.cover) + '">' : "") +
        '<span class="mr-sg-t">' + esc(x.title) + "</span>" +
        (x.description ? '<span class="mr-sg-d">' + esc(clip(x.description, 110)) + "</span>" : "") + "</button>";
    }).join("") + "</div>";
  }

  function track(step, extra) { try { if (root.rhActivity && root.rhActivity.myRevolution) root.rhActivity.myRevolution(step, extra || {}); } catch (e) {} }

  function open(slug) {
    if (typeof root.handleActivationCardClick === "function") root.handleActivationCardClick(slug);
    else if (root.location) root.location.hash = "activation-" + slug;
  }

  function paint(el, rev) {
    if (!el || !rev || rev.category !== "spiritual-gifts") return;
    var old = el.querySelector(".mr-sg"); if (old) old.remove();
    var list = picks(rev, root.ACTIVATION_DETAILS); if (!list.length) return;
    var box = root.document.createElement("div"); box.className = "mr-sg"; box.innerHTML = html(list);
    var anchor = el.querySelector(".mr-dash-refine"); if (anchor) el.insertBefore(box, anchor); else el.appendChild(box);
    box.addEventListener("click", function (e) {
      var b = e.target.closest && e.target.closest("[data-sg-slug]"); if (!b) return;
      var slug = b.getAttribute("data-sg-slug"); track("sg_pick_tap", { item: slug, focus: rev.focus }); open(slug);
    });
    track("sg_picks_view", { focus: rev.focus });
  }

  return { payload: payload, picks: picks, html: html, paint: paint };
});
