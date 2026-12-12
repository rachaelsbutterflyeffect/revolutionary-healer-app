/* Shared assessment engine kit (Dec 11 2026, m). Mock-up only.
   The Spiritual Gifts engine (rf-sg.js) turned into a builder, so Money & Receiving, Business & Impact and Energy & Frequency
   run on exactly the same screens, points and logic. Each category file (rf-mr.js, rf-bi.js, rf-ef.js) passes in its own words only.
   Activations are NOT written into the category files. They come from one data block, rf-activation-map.js (RH_ACT_MAP):
   a slot is used only when its status is "live" AND the slug is in the live library catalog (RH_CATALOG). Any other slot is skipped
   (never replaced by a stand-in); if a focus ever had none, the result says "activationsPending" and lists no activation. */
(function (root) {
  "use strict";
  function build(D) {
  var W = { explicit: 5, strong: 3, support: 1, confirm: 5, typed: 1.5, confirmGap: 1 };
  var CAT = D.cat, CATNAME = D.catName, OWN = D.own;
  var S = D.S;
  function P(o) { var r = {}; Object.keys(o || {}).forEach(function (k) { r[S[k] || k] = o[k]; }); return r; }
  // ---------- activations, from the shared map (lazy, so the map and catalog can load in any order) ----------
  function MAP() { return root.RH_ACT_MAP || { subs: {}, patterns: {} }; }
  function inLibrary(slug) { var c = root.RH_CATALOG; return !!(c && (c.items || []).some(function (x) { return x.slug === slug; })); }
  function isLive(x) { return !!(x && x.status === "live" && x.slug && inLibrary(x.slug)); }
  function slotsFor(code) { return (MAP().subs[code] || []).slice(); }
  function liveActs(code) { return slotsFor(code).filter(isLive).map(function (x) { return [x.title, x.slug]; }); }
  function plannedActs(code) { return slotsFor(code).filter(function (x) { return !isLive(x); }); }
  function patAct(id) { var x = MAP().patterns[id]; return isLive(x) ? [x.title, x.slug] : null; }
  function plannedFor(p) { var x = MAP().patterns[p.id]; return x && !isLive(x) ? { slug: x.slug, title: x.title } : null; }
  // ---------- the six subcategories ----------
  var SUBS = {};
  Object.keys(D.SUBS).forEach(function (k) {
    var s = Object.assign({ legacy: "" }, D.SUBS[k]);
    Object.defineProperty(s, "acts", { enumerable: true, get: function () { return liveActs(k); } });
    Object.defineProperty(s, "planned", { enumerable: false, get: function () { return plannedActs(k); } });
    SUBS[k] = s;
  });
  var ORDER = Object.keys(SUBS);
  var OUTSIDE = {};
  // ---------- Section 2 ----------
  var Q1 = D.Q1.map(function (o) { return Object.assign({}, o, { sub: S[o.sub] || o.sub }); });
  function M(r) { return { id: r[0], label: r[1], feel: r[2], ic: r[3], pts: P(r[4]), kind: r[5] || "feel" }; }
  var Q2 = {}; Object.keys(D.Q2).forEach(function (k) { Q2[k] = D.Q2[k].map(M); });
  var WHY_BASE = D.WHY_BASE, WHY_ADAPT = D.WHY_ADAPT;
  // ---------- Section 3 ----------
  function O(r) { return { id: r[0], label: r[1], pts: P(r[2]), pattern: r[3] || "" }; }
  var WHEN = D.WHEN.map(O), RESPOND = D.RESPOND.map(O), HARD = D.HARD.map(O);
  var DONT_KNOW = { id: "dont_know", label: "I don’t know yet", pts: {} };
  // ---------- Section 5 ----------
  var CONNECT = D.CONNECT;
  var PATTERNS = D.PATTERNS.map(function (r) {
    var p = { id: r[0], name: r[1], line: r[2], sub: S[r[3]] || r[3], from: r[4], ind: r[5], step: r[6], guide: r[7] };
    Object.defineProperty(p, "act", { enumerable: true, get: function () { return patAct(p.id); } });
    return p;
  });
  var INFL = D.INFL;

  function patternById(id) { return PATTERNS.filter(function (x) { return x.id === id; })[0] || null; }
  // The patterns their answers point to, strongest first (at most three).
  function detectPatterns(a) {
    var ids = [];
    ["mb_struggle", "mb_more", "mb_why", "mb_when", "mb_respond", "mb_hard"].forEach(function (q) { sel(a, q).forEach(function (x) { ids.push(x); }); });
    var r = PATTERNS.map(function (p, i) { var n = 0; ids.forEach(function (x) { n += p.from[x] || 0; }); return { p: p, i: i, n: n }; });
    r.sort(function (x, y) { return y.n - x.n || x.i - y.i; });
    var out = r.filter(function (x) { return x.n >= 2; }).slice(0, 3).map(function (x) { return x.p; });
    if (out.length < 2) r.forEach(function (x) { if (out.length < 2 && out.indexOf(x.p) < 0) out.push(x.p); });
    return out;
  }
  // What the member said about each pattern shown: confirmed, rejected (never used again), or not yet answered.
  function patternState(a) {
    var shown = detectPatterns(a), ans = (a && a.mb_patterns && a.mb_patterns.pat) || {};
    return { shown: shown, confirmed: shown.filter(function (p) { return ans[p.id] === "yes"; }), rejected: shown.filter(function (p) { return ans[p.id] === "no"; }) };
  }

  // ---------- helpers ----------
  function sel(a, q) { var x = a && a[q]; return [].concat((x && x.sel) || []).filter(Boolean); }
  function q1Opt(id) { return Q1.filter(function (o) { return o.id === id; })[0] || null; }
  function q1Subs(a) { return sel(a, "mb_struggle").map(q1Opt).filter(Boolean).map(function (o) { return o.sub; }); }
  function allQ2() { var out = []; Object.keys(Q2).forEach(function (k) { Q2[k].forEach(function (o) { out.push(Object.assign({ for: k }, o)); }); }); return out; }
  var Q2ALL = allQ2();
  function find(list, id) { return list.filter(function (o) { return o.id === id; })[0] || null; }
  function whyOpts(a) {
    var first = sel(a, "mb_struggle").filter(function (x) { return x !== "other"; })[0], ad = first && WHY_ADAPT[first];
    var list = WHY_BASE.slice();
    list.push(ad ? { id: ad[0], label: ad[1], pts: P(ad[2]) } : { id: "know", label: "I know something needs to change.", pts: {} });
    return list;
  }
  function q2Opts(a) {
    var picks = sel(a, "mb_struggle").filter(function (x) { return x !== "other" && Q2[x]; });
    if (!picks.length) return Object.keys(Q2).slice(0, 5).map(function (k) { return Q2[k][0]; });
    if (picks.length === 1) return Q2[picks[0]].slice();
    return Q2[picks[0]].slice(0, 3).concat(Q2[picks[1]].slice(0, 2));
  }
  // rank a bank by how well each answer fits what they've shared so far (their scores), keep the bank order on ties
  function ranked(bank, scores, n, must) {
    var r = bank.map(function (o, i) { var sc = 0; Object.keys(o.pts).forEach(function (k) { sc += (scores[k] || 0) * o.pts[k]; }); return { o: o, i: i, sc: sc }; });
    r.sort(function (x, y) { return y.sc - x.sc || x.i - y.i; });
    // the best fits first, then answers that open a different door, so later answers can point somewhere new
    var fit = Math.min(3, n - 1), out = r.slice(0, fit).map(function (x) { return x.o; });
    var lead = function (o) { var ks = Object.keys(o.pts); ks.sort(function (x, y) { return o.pts[y] - o.pts[x]; }); return ks[0]; };
    var covered = out.map(lead);
    var seed = seedOf(scores), rest = r.filter(function (x) { return out.indexOf(x.o) < 0; });
    rest.sort(function (x, y) { return y.sc - x.sc || ((x.i + seed) % bank.length) - ((y.i + seed) % bank.length); });
    rest.forEach(function (x) { var o = x.o; if (out.length < n && covered.indexOf(lead(o)) < 0) { out.push(o); covered.push(lead(o)); } });
    r.forEach(function (x) { if (out.length < n && out.indexOf(x.o) < 0) out.push(x.o); });
    (must || []).forEach(function (m) { if (out.indexOf(m) < 0) { out.pop(); out.push(m); } });
    // keep the chosen ones in their bank order so the screen reads naturally
    return bank.filter(function (o) { return out.indexOf(o) >= 0; });
  }
  // a steady per-member offset, so people who start in different places are offered different "other doors"
  function seedOf(scores) { var top = ORDER.filter(function (k) { return scores[k] > 0; })[0] || ""; var n = 0; for (var i = 0; i < top.length; i++) n += top.charCodeAt(i) * (i + 1); return n; }
  function textHits(txt) {
    var low = String(txt || "").toLowerCase(), best = null, bn = 0;
    if (!low.trim()) return null;
    ORDER.forEach(function (k) { var n = SUBS[k].words.filter(function (w) { return low.indexOf(w) >= 0; }).length; if (n > bn) { bn = n; best = k; } });
    return best;
  }

  // ---------- scoring ----------
  var SECTION_ORDER = ["mb_struggle", "mb_more", "mb_why", "mb_when", "mb_respond", "mb_hard", "mb_patterns", "mb_confirm", "mb_connect", "mb_refine"];
  function optionList(qid, a, scores) {
    if (qid === "mb_struggle") return Q1.map(function (o) { var p = {}; p[o.sub] = W.explicit; return Object.assign({}, o, { pts: p }); });
    if (qid === "mb_more") return q2Opts(a);
    if (qid === "mb_why") return whyOpts(a);
    if (qid === "mb_when") return ranked(WHEN, scores, 5);
    if (qid === "mb_respond") return ranked(RESPOND, scores, 5);
    if (qid === "mb_hard") return ranked(HARD, scores, 4).concat([DONT_KNOW]);
    return [];
  }
  function compute(a, upTo) {
    a = a || {};
    var scores = {}, evidence = [], keys = ORDER.concat(Object.keys(OUTSIDE));
    keys.forEach(function (k) { scores[k] = 0; });
    var frozen = {}; // the score snapshot each question's answers were generated from
    var stop = upTo ? SECTION_ORDER.indexOf(upTo) : SECTION_ORDER.length;
    SECTION_ORDER.slice(0, stop < 0 ? SECTION_ORDER.length : stop).forEach(function (qid) {
      if (qid === "mb_connect" || qid === "mb_refine" || qid === "mb_patterns" || qid === "mb_confirm") return; // handled after
      var snapshot = JSON.parse(JSON.stringify(scores)); frozen[qid] = snapshot;
      var opts = optionList(qid, a, snapshot), picked = sel(a, qid), per = {};
      picked.forEach(function (id) {
        var o = find(opts, id); if (!o) return;
        Object.keys(o.pts || {}).forEach(function (k) {
          var w = o.pts[k], kind = qid === "mb_struggle" ? "explicit" : w >= 3 ? "strong" : "support";
          if (!per[k] || per[k].w < w) per[k] = { w: w, kind: kind, text: o.label }; // same theme twice in one answer counts once
        });
      });
      Object.keys(per).forEach(function (k) { scores[k] += per[k].w; evidence.push({ key: k, points: per[k].w, kind: per[k].kind, question: qid, answer: per[k].text }); });
      var typed = a[qid] && (a[qid].otherText || a[qid].text);
      if (typed && picked.indexOf("other") >= 0) {
        var hit = textHits(typed);
        if (hit) { scores[hit] += W.typed; evidence.push({ key: hit, points: W.typed, kind: "typed", question: qid, answer: String(typed).slice(0, 120) }); }
      }
    });
    // Section 4 patterns: confirmed ones add to the area they point to, rejected ones are taken off it
    if (SECTION_ORDER.indexOf("mb_patterns") < (stop < 0 ? SECTION_ORDER.length : stop)) {
      var ps = patternState(a);
      ps.confirmed.forEach(function (p) { if (scores[p.sub] != null) { scores[p.sub] += 2; evidence.push({ key: p.sub, points: 2, kind: "pattern", question: "mb_patterns", answer: p.name }); } });
      ps.rejected.forEach(function (p) { if (scores[p.sub] != null && scores[p.sub] > 0) { scores[p.sub] -= 1; evidence.push({ key: p.sub, points: -1, kind: "rejected pattern", question: "mb_patterns", answer: p.name }); } });
    }
    return { scores: scores, evidence: evidence, frozen: frozen };
  }
  // Section 5 answer sets come from Sections 2–4 only, so confirming something never reshuffles the list it came from.
  function connectOpts(a) {
    var base = compute(a, "mb_connect"), sc = base.scores, prim = primaryOf(a, sc);
    var no = patternState(a).rejected.map(function (p) { return p.sub; }); // an area tied to a pattern they said "not really" to isn't offered
    var cand = Object.keys(CONNECT).filter(function (k) { return k !== prim && sc[k] > 0 && no.indexOf(k) < 0; });
    cand.sort(function (x, y) { return sc[y] - sc[x] || Object.keys(CONNECT).indexOf(x) - Object.keys(CONNECT).indexOf(y); });
    var fill = Object.keys(CONNECT).filter(function (k) { return k !== prim && cand.indexOf(k) < 0 && no.indexOf(k) < 0; });
    var pick4 = cand.slice(0, 3), rest = cand.slice(3).concat(fill);
    var outside = rest.filter(function (k) { return OUTSIDE[k] && sc[k] > 0; })[0];
    pick4.push(outside || rest[0]);
    return pick4.filter(Boolean).map(function (k) { return { id: "c_" + k, key: k, label: CONNECT[k] }; });
  }
  // Section 5 refine screen: only when two or more confirmed areas could sit beside the main focus.
  function supportCandidates(a) {
    var base = compute(a, "mb_refine"), sc = base.scores, prim = primaryOf(a, sc), ev = base.evidence.slice();
    var cOpts = connectOpts(a), cSel = sel(a, "mb_connect"), out = [];
    cSel.forEach(function (id) { var o = find(cOpts, id); if (o && o.key !== prim) { var n = ev.filter(function (e) { return e.key === o.key; }).length + 1; if (n >= 2) out.push(o); } });
    return out;
  }
  function refineOpts(a) { return supportCandidates(a).map(function (o) { return { id: o.id, label: o.label, themes: [] }; }); }
  function refineNeeded(a) { return supportCandidates(a).length >= 2; }
  function primaryOf(a, sc) {
    var c = q1Subs(a);
    if (!c.length) { var best = null; ORDER.forEach(function (k) { if (best == null || sc[k] > sc[best]) best = k; }); return best || ORDER[0]; }
    if (c.length === 1) return c[0];
    if (sc[c[1]] > sc[c[0]]) return c[1];
    if (sc[c[1]] === sc[c[0]]) { // tie: their "feel instead" answer decides
      var more = sel(a, "mb_more").map(function (id) { return find(Q2ALL, id); }).filter(Boolean)[0];
      if (more && more.pts[c[1]] && !(more.pts[c[0]] >= more.pts[c[1]])) return c[1];
    }
    return c[0];
  }
  function suggestion(a) { // a different Spiritual Gifts focus that pulled clearly ahead in Sections 2–4
    var sc = compute(a, "mb_connect").scores, prim = primaryOf(a, sc), best = null;
    ORDER.forEach(function (k) { if (k !== prim && (best == null || sc[k] > sc[best])) best = k; });
    return best && sc[best] - sc[prim] >= W.confirmGap ? best : null;
  }

  var INFL_ORDER = ["money", "energy", "business", "wellbeing", "spirit"];
  var INFL_COMMON = [{ id: "occasional", label: "It affects me sometimes, but it’s not a big concern", mb: "", pat: "" },
    { id: "unsure", label: "I’m not sure how these are connected yet", mb: "", pat: "" },
    { id: "other", label: "Something else", mb: "", pat: "", other: true }];
  var RATING = [[0, "Not connected"], [1, "Slightly connected"], [2, "Somewhat influential"], [3, "Significantly influential"], [4, "A major contributing factor"]];
  function zoomOpts(a) { // one option per main category, worded from what they've already shared
    var base = compute(a, "mb_connect"), sc = base.scores, ps = patternState(a);
    var c = ps.confirmed.map(function (p) { return p.id; }), r = ps.rejected.map(function (p) { return p.id; });
    var out = INFL_ORDER.map(function (k) {
      var g = INFL[k], v = g.variants.filter(function (x) { return !x.when || x.when(c, r, sc); })[0];
      return { id: "z_" + k, key: k, variant: v.id, label: v.label, cat: g.cat, catName: g.catName, sub: v.sub, name: v.name };
    });
    return out.concat([{ id: "other", label: "Something else", other: true }, { id: "none", label: "Nothing else comes to mind", exclusive: true }]);
  }
  function zoomPicked(a) { // the areas to follow up on, max 3, in the order shown
    var s = sel(a, "mb_zoom"); if (s.indexOf("none") >= 0) return [];
    var o = zoomOpts(a).filter(function (x) { return x.key && s.indexOf(x.id) >= 0; });
    if (s.indexOf("other") >= 0 && a.mb_zoom && String(a.mb_zoom.otherText || "").trim()) o.push({ id: "other", key: "other", label: String(a.mb_zoom.otherText).trim(), cat: "", catName: "Something else", sub: "", name: "what you described" });
    return o.slice(0, 3);
  }
  function linkFor(a, n) { // Question 2 screen n (1-3)
    var z = zoomPicked(a)[n - 1]; if (!z) return null;
    var g = INFL[z.key], show = (g ? g.show : []).concat(INFL_COMMON);
    return { area: z, prompt: "You’ve shared that " + z.name + " may also be influencing your experience. How does this tend to show up in your daily life?", options: show };
  }
  function influenceProfile(a) { // every main category: confirmed influence, rated 0, said nothing else, or not explored
    var picked = zoomPicked(a), none = sel(a, "mb_zoom").indexOf("none") >= 0, answered = !!a.mb_zoom, list = [], ps = patternState(a);
    var rejP = ps.rejected.map(function (p) { return p.id; }), rej = ps.rejected.map(function (p) { return p.sub; });
    var conf = ps.confirmed.map(function (p) { return p.id; }), date = (a._at && a._at.mb_zoom) || new Date().toISOString().slice(0, 10);
    picked.forEach(function (z, i) {
      var ans = a["mb_link_" + (i + 1)] || {}, L = linkFor(a, i + 1), ids = [].concat(ans.sel || []), rv = ans.sliders && ans.sliders.influence, rating = typeof rv === "number" ? rv : null;
      var shows = L.options.filter(function (o) { return ids.indexOf(o.id) >= 0; });
      var desc = shows.map(function (o) { return o.other ? String(ans.otherText || "").trim() || o.label : o.label; });
      var mbs = [], pats = [];
      shows.forEach(function (o) { if (o.mb && mbs.indexOf(o.mb) < 0) mbs.push(o.mb); if (o.pat && pats.indexOf(o.pat) < 0) pats.push(o.pat); });
      if (z.key === OWN) { var b = compute(a, "mb_connect").scores, pr = primaryOf(a, b), best = null; ORDER.forEach(function (k) { if (k !== pr && b[k] > 0 && (!best || b[k] > b[best])) best = k; }); if (best && mbs.indexOf(best) < 0) mbs.unshift(best); }
      list.push({ key: z.key, category: z.cat, categoryName: z.catName, subcategory: z.sub || "", response: z.label, name: z.name, description: desc, rating: rating,
        ratingLabel: rating == null ? "" : RATING[rating][1], status: rating === 0 ? "rated 0" : (rating == null ? "not rated" : "confirmed"),
        mbAreas: mbs, patterns: pats.filter(function (p) { return rejP.indexOf(p) < 0; }), droppedPatterns: pats.filter(function (p) { return rejP.indexOf(p) >= 0; }), confirmedPatterns: pats.filter(function (p) { return conf.indexOf(p) >= 0; }), date: date });
    });
    var seen = list.map(function (x) { return x.key; });
    INFL_ORDER.forEach(function (k) { if (seen.indexOf(k) < 0) list.push({ key: k, category: INFL[k].cat, categoryName: INFL[k].catName, subcategory: "", response: "", description: [], rating: null, ratingLabel: "", status: !answered ? "not explored" : (none ? "nothing else came to mind" : "not chosen"), mbAreas: [], patterns: [], confirmedPatterns: [], date: answered ? date : "" }); });
    return list;
  }
  function intentOpts(a) { // Question 3: their original focus first, then up to two real alternatives
    var base = compute(a, "mb_connect"), sc = base.scores, first = primaryOf(a, sc), sg = suggestion(a), now = (sg && sel(a, "mb_confirm")[0] === "yes") ? sg : first;
    var no = patternState(a).rejected.map(function (p) { return p.sub; });
    var alts = ORDER.filter(function (k) { return k !== now && sc[k] > 0 && no.indexOf(k) < 0; }).sort(function (x, y) { return sc[y] - sc[x]; });
    // a Spiritual Gifts area they linked strongly in Question 2 earns a place too
    influenceProfile(a).forEach(function (f) { if (f.rating >= 3) f.mbAreas.forEach(function (k) { if (k !== now && no.indexOf(k) < 0 && alts.indexOf(k) < 0) alts.push(k); }); });
    var o = [{ id: "i_" + now, key: now, label: SUBS[now].title, line: SUBS[now].focus.replace(/^Your focus is /, "").replace(/^./, function (c) { return c.toUpperCase(); }), tag: "What you came here for" }];
    alts.slice(0, 2).forEach(function (k) { o.push({ id: "i_" + k, key: k, label: SUBS[k].title, line: SUBS[k].focus.replace(/^Your focus is /, "").replace(/^./, function (c) { return c.toUpperCase(); }) }); });
    return o;
  }
  function intentChanged(a) { var s = sel(a, "mb_intent")[0], o = intentOpts(a); return !!(s && o[0] && s !== o[0].id && o.some(function (x) { return x.id === s; })); }
  function result(a, extra) {
    a = a || {}; extra = extra || {};
    var base = compute(a), sc = base.scores, ev = base.evidence.slice();
    var firstPick = primaryOf(a, sc);
    var sugg = suggestion(a), conf = sel(a, "mb_confirm")[0];
    var primary = firstPick, confirmed = [], rejected = [];
    if (sugg && conf === "yes") { primary = sugg; confirmed.push(sugg); }
    if (sugg && conf === "keep") rejected.push(sugg);
    // Section 5 Question 3: their final intention sets the direction (never changed by outside areas or higher scores alone)
    var io = intentOpts(a), ip = sel(a, "mb_intent")[0], ik = null;
    io.forEach(function (o) { if (o.id === ip) ik = o.key; });
    var intentSwitched = false;
    if (ik && ik !== primary) { if (primary !== firstPick || sugg) rejected.push(primary); primary = ik; confirmed.push(ik); intentSwitched = true; }
    else if (ik) confirmed.push(ik);
    var influences = influenceProfile(a);
    // supporting focus: Spiritual Gifts only. A confirmed pattern's area or an area they linked (rated 2+) in Question 2, seen in 2+ answers.
    var noSubs = patternState(a).rejected.map(function (p) { return p.sub; }), cand = [];
    patternState(a).confirmed.forEach(function (p) { if (SUBS[p.sub]) cand.push(p.sub); });
    influences.forEach(function (f) { if (f.rating >= 2) f.mbAreas.forEach(function (k) { cand.push(k); }); });
    if (intentSwitched && firstPick !== primary) cand.push(firstPick);
    var support = null;
    cand.filter(function (k, i) { return cand.indexOf(k) === i && k !== primary && noSubs.indexOf(k) < 0; }).forEach(function (k) {
      var n = ev.filter(function (e) { return e.key === k; }).length + cand.filter(function (x) { return x === k; }).length;
      if (n >= 2 && sc[k] > 0 && (!support || sc[k] > sc[support])) support = k;
    });
    var supportInfo = support ? { key: support, category: CAT, categoryName: CATNAME, name: SUBS[support].name, label: SUBS[support].title } : null, secondaryCategory = null;
    // patterns they confirmed, strongest first (rejected ones are never used)
    var pst = patternState(a), pats = pst.confirmed;
    var patterns = pats.map(function (p) { return p.name; });
    // outcomes and motivation in their own words
    var more = sel(a, "mb_more").map(function (id) { return find(Q2ALL, id); }).filter(Boolean);
    var moreOther = a.mb_more && sel(a, "mb_more").indexOf("other") >= 0 ? String(a.mb_more.otherText || "").trim() : "";
    var emo = more.filter(function (o) { return o.kind === "feel"; }).map(function (o) { return o.label; });
    var life = more.filter(function (o) { return o.kind === "life"; }).map(function (o) { return o.label; });
    if (moreOther) life.push(moreOther);
    var why = sel(a, "mb_why").map(function (id) { var o = find(whyOpts(a), id); return o && o.label; }).filter(Boolean);
    if (a.mb_why && sel(a, "mb_why").indexOf("other") >= 0 && a.mb_why.otherText) why.push(String(a.mb_why.otherText).trim());
    var P0 = SUBS[primary];
    var ranking = Object.keys(sc).sort(function (x, y) { return sc[y] - sc[x]; }).filter(function (k) { return sc[k] > 0; });
    return {
      v: D.v, category: CAT, categoryName: CATNAME,
      firstPick: firstPick, primary: primary, primaryName: P0.name, title: P0.title, focus: P0.focus, legacy: P0.legacy,
      suggested: sugg, support: supportInfo, secondaryCategory: secondaryCategory, intentSwitched: intentSwitched, influences: influences,
      patterns: patterns, pattern: patterns[0] || "", patternInfo: pats.map(function (p) { return { id: p.id, name: p.name, line: p.line, guide: p.guide, step: p.step, activation: p.act ? p.act[0] : null, activationPlanned: p.act ? null : plannedFor(p), indicator: p.ind }; }),
      rejectedPatterns: pst.rejected.map(function (p) { return p.name; }), shownPatterns: pst.shown.map(function (p) { return p.name; }),
      emotionalOutcome: emo, tangibleOutcome: life, motivation: why,
      indicators: indicatorsFor(a, primary, primary !== firstPick), activations: (function () { // main focus first, then what the confirmed patterns call for, then the supporting focus
        var SHARED = window.RH_ACT_MAP && RH_ACT_MAP.resultList ? RH_ACT_MAP.resultList(primary, pats, function (p) { return p.act || null; }) : null; if (SHARED && SHARED.length) return SHARED; // Dec 11 2026: one shared rule, main first then supportive, no cap
        var l = P0.acts.length ? [P0.acts[0]] : [];
        pats.slice(0, 2).forEach(function (p) { if (p.act && !l.some(function (x) { return x[0] === p.act[0]; })) l.push(p.act); });
        var sa = support && (SUBS[support].acts || [])[0];
        if (sa && !l.some(function (x) { return x[0] === sa[0]; })) l.push(sa);
        P0.acts.slice(1).forEach(function (x) { if (l.length < 3 && !l.some(function (y) { return y[0] === x[0]; })) l.push(x); });
        l = l.slice(0, 4);
        // Dec 11 2026 (Rachael): wherever Recalibration is recommended, Expansion comes just before it
        var ri = l.findIndex(function (x) { return x[1] === "nervous-system-recalibration"; });
        if (ri >= 0) { var ei = l.findIndex(function (x) { return x[1] === "nervous-system-expansion"; });
          if (ei < 0) l.splice(ri, 0, ["Nervous System Expansion", "nervous-system-expansion"]);
          else if (ei > ri) { var ex = l.splice(ei, 1)[0]; l.splice(ri, 0, ex); } }
        return l.map(function (x) { return { name: x[0], slug: x[1] }; }); })(),
      firstStep: (function () { var f = pats[0] ? { name: pats[0].act ? pats[0].act[0] : "", line: pats[0].step } : { name: P0.acts[0] ? P0.acts[0][0] : "", line: P0.step };
        return f.name === "Nervous System Recalibration Activation" ? { name: "Nervous System Expansion", line: f.line } : f; })(), // Dec 11 2026: Expansion before Recalibration
      guidance: pats.map(function (p) { return { pattern: p.name, line: p.step }; }),
      checkIn: (function () { var inds = indicatorsFor(a, primary, primary !== firstPick), pi = pats[0] && inds.filter(function (x) { return x.id === pats[0].ind; })[0]; return (pi || inds[0]).checkIn; })(),
      activationsPending: !P0.acts.length, plannedActivations: P0.planned.map(function (x) { return { slug: x.slug, title: x.title, role: x.role }; }),
      scores: sc, ranking: ranking, evidence: ev, confirmed: confirmed, rejected: rejected
    };
  }
  // Three personal indicators: from the first-question picks (2 from the first, 1 from the second), else from the main focus.
  function indicatorsFor(a, primary, switched) {
    var subs = q1Subs(a), list = [];
    if (switched) list = SUBS[primary].ind.slice();
    else if (subs.length >= 2) list = SUBS[subs[0]].ind.slice(0, 2).concat([SUBS[subs[1]].ind[0]]);
    else list = SUBS[subs[0] || primary].ind.slice();
    var out = list.map(function (x) { return { id: x[0], label: x[1], low: x[2], high: x[3], checkIn: x[4] }; });
    // confirmed patterns bring their own indicator into the three (the first stays with the main focus)
    var extras = [];
    patternState(a).confirmed.forEach(function (p) { var ii = indicatorById(p.ind); if (ii && !out.some(function (x) { return x.id === ii.id; }) && !extras.some(function (x) { return x.id === ii.id; })) extras.push(ii); });
    if (extras.length === 1) out[2] = extras[0];
    else if (extras.length >= 2) { out[1] = extras[0]; out[2] = extras[1]; }
    return out;
  }
  function indicatorById(id) {
    var f = null; ORDER.forEach(function (k) { SUBS[k].ind.forEach(function (x) { if (x[0] === id) f = { id: x[0], label: x[1], low: x[2], high: x[3], checkIn: x[4] }; }); });
    return f;
  }
  // Answer sets for the adaptive screens (rf-myrev.js asks for these by question id).
  function options(qid, a) {
    a = a || {};
    if (qid === "mb_struggle") return Q1.map(function (o) { return { id: o.id, label: o.label, say: o.say, title: o.title, cine: o.cine, themes: [] }; });
    if (qid === "mb_connect") return connectOpts(a).map(function (o) { return { id: o.id, label: o.label, themes: [] }; }).concat([{ id: "none", label: "None of these feel connected", exclusive: true, themes: [] }]);
    if (qid === "mb_patterns") return patternState(a).shown.map(function (p) { return { id: p.id, label: p.name, line: p.line, themes: [] }; });
    if (qid === "mb_refine") return refineOpts(a);
    if (qid === "mb_zoom") return zoomOpts(a).map(function (o) { return { id: o.id, label: o.label, other: o.other, exclusive: o.exclusive, themes: [] }; });
    if (/^mb_link_\d$/.test(qid)) { var L = linkFor(a, +qid.slice(-1)); return L ? L.options.map(function (o) { return { id: o.id, label: o.label, other: o.other, themes: [] }; }) : []; }
    if (qid === "mb_intent") return intentOpts(a).map(function (o) { return { id: o.id, label: o.label, line: o.line, tag: o.tag, themes: [] }; });
    if (qid === "mb_confirm") {
      var s = suggestion(a);
      return [{ id: "yes", label: "Yes, that fits better", themes: [] }, { id: "keep", label: "Keep my first focus", themes: [] }].map(function (o) { o.sugg = s; return o; });
    }
    var snap = compute(a, qid).scores;
    return optionList(qid, a, snap).map(function (o) { return { id: o.id, label: o.label, feel: o.feel, ic: o.ic, themes: [] }; });
  }

  var Q2YOU = D.Q2YOU;
  var PROMPTS = D.PROMPTS;
  var API = { PROMPTS: PROMPTS, category: CAT, categoryName: CATNAME, q2you: function (id) { return Q2YOU[id] || ""; }, INFL: INFL, RATING: RATING, zoomOpts: zoomOpts, zoomPicked: zoomPicked, linkFor: linkFor, influenceProfile: influenceProfile, intentOpts: intentOpts, intentChanged: intentChanged, W: W, SUBS: SUBS, ORDER: ORDER, OUTSIDE: OUTSIDE, Q1: Q1, Q2: Q2, PATTERNS: PATTERNS, CONNECT: CONNECT, patternState: patternState, refineNeeded: refineNeeded,
    options: options, result: result, suggestion: suggestion, indicatorsFor: function (a) { var r = compute(a, "mb_connect"), f = primaryOf(a, r.scores), sg = suggestion(a), yes = sg && sel(a, "mb_confirm")[0] === "yes"; return indicatorsFor(a, yes ? sg : f, !!yes); },
    indicatorById: indicatorById, indicatorsForIntent: function (a) { var o = intentOpts(a), s = sel(a, "mb_intent")[0], k = null; o.forEach(function (x) { if (x.id === s) k = x.key; }); return k ? indicatorsFor(a, k, true) : []; }, q2: function (id) { return find(Q2ALL, id); }, q1: q1Opt,
    liveActs: liveActs, plannedActs: plannedActs,
    universal: [{ id: "u_body", label: "Body", low: "Very tense or uncomfortable", high: "At ease and comfortable" },
      { id: "u_mind", label: "Mind", low: "Overwhelmed or scattered", high: "Clear and focused" },
      { id: "u_emotions", label: "Emotions", low: "Emotionally distressed", high: "Emotionally at ease" }] };
  root.RH_ENGINES = root.RH_ENGINES || {}; root.RH_ENGINES[CAT] = API;
  return API;
  }
  root.RH_ENGINE_KIT = { build: build };
})(typeof window !== "undefined" ? window : globalThis);
