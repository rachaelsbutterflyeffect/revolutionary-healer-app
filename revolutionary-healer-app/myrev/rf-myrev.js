/* My Revolution initial assessment (MY_REVOLUTION_ASSESSMENT, Phase 1). Loaded only when /api/features says
 * myRevolutionAssessment is true for this member (see the held-back feature loader in app-refresh.html).
 * Flag off: this file is never fetched and the app is unchanged.
 *
 * One adaptive framework, two entry points: existing members (one-time upgrade welcome with an opt-in look back
 * at their past data) and new members (intro). Five stages: 1 Identify, 2 Deepen, 3 Whole-life baseline,
 * 4 Connected areas, 5 Build it together (the editable reveal). Golden light orb transitions, the Golden Light
 * Reveal, a confidence screen with an illustrative path, a calendar milestone date, confirm, then the
 * My Revolution dashboard shows their real data. Every answer autosaves (server + this device) for resume.
 * Content and scoring live in public/rf-myrev-config.js. Usage trackers are silent (rhActivity.myRevolution).
 * Daily check-in is NOT part of this file.
 */
(function (root, factory) {
  var api = factory(root);
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root && root.document && !root.__rfMyRev) { root.__rfMyRev = 1; api.boot(root); }
})(typeof globalThis !== "undefined" ? globalThis : this, function (root) {
  "use strict";

  // ------------------------------------------------------------------ engine (pure; tested in node)
  function cfg() { return (root && root.RF_MYREV_CONFIG) || (typeof require === "function" ? require("./rf-myrev-config.js") : null); }
  function lc(s) { return String(s == null ? "" : s).toLowerCase(); }
  function clean(s, n) { return String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n || 600); }

  function themesFromText(text, C) {
    C = C || cfg();
    var t = " " + lc(text) + " ", out = [];
    Object.keys(C.THEMES).forEach(function (id) {
      if (C.THEMES[id].words.some(function (w) { return t.indexOf(w) >= 0; })) out.push(id);
    });
    return out;
  }

  // Dec 11 2026 (h): Mind & Body and Spiritual Gifts each have their own engine (RH_ENGINES). RH_MB always points at the engine
  // for the member's main area, so every existing MBX() call below keeps working. Other areas keep the Mind & Body engine, as before.
  function useEngine(cat) {
    var g = typeof window !== "undefined" ? window : globalThis, E = g.RH_ENGINES;
    if (E) { var e = E[cat] || E["mind-body"]; if (e) g.RH_MB = e; }
    return cat;
  }
  function categoryOf(state) {
    var a = state.answers && state.answers.s1_area, c;
    if (a && a.primary) c = a.primary;
    else if (a && a.sel && !Array.isArray(a.sel)) c = a.sel; // older single-choice answers
    else c = state.inferredCategory || "";
    return useEngine(c);
  }

  // Dec 8 2026: first question is multi-select. picks = everything tapped (category ids + "other").
  // primary = the one area that drives the personalized path; secondary = the other picked categories.
  function areaPicks(state) { var a = state && state.answers && state.answers.s1_area; return (a && Array.isArray(a.sel)) ? a.sel : []; }
  function areaCats(state) { return areaPicks(state).filter(function (id) { return id !== "other"; }); }
  var MB_REPLACED = ["s1_change", "s1_instead", "s1_why", "s2_pattern", "s2_block", "s2_tried", "s2_affects", "s2_progress", "s3_b", "s4_connected", "s4_first"];
  function MBX() { return (typeof window !== "undefined" && window.RH_MB) || (typeof globalThis !== "undefined" && globalThis.RH_MB) || null; }
  function mbScale(state, C) { return isMindBodyPath(state) && MBX() ? 10 : (C || cfg()).SCORING.scale; }
  // Dec 11 2026 (m): every path now has its own full engine (rf-mb.js, rf-sg.js, and rf-mr.js / rf-bi.js / rf-ef.js built with rf-engine-kit.js).
  var ENGINE_PATHS = ["mind-body", "spiritual-gifts", "money-receiving", "business-impact", "energy-frequency"];
  function hasEngine(c) { var g = typeof window !== "undefined" ? window : globalThis, E = g.RH_ENGINES; return ENGINE_PATHS.indexOf(c) >= 0 && !!(E ? E[c] : (c === "mind-body" || c === "spiritual-gifts")); }
  function isMindBodyPath(state) { return hasEngine(categoryOf(state)); }
  function mbSel(state, qid) { var a = state && state.answers && state.answers[qid]; return [].concat((a && a.sel) || []); }
  function mbOpt(qid, id, C) { var X = MBX(); if (X && qid === "mb_struggle") return X.q1(id); if (X && qid === "mb_more") return X.q2(id); var q = C.QUESTIONS.filter(function (x) { return x.id === qid; })[0]; return ((q && q.options) || []).filter(function (o) { return o.id === id; })[0] || null; }
  function joinPlain(arr) { if (arr.length <= 1) return arr[0] || ""; if (arr.length === 2) return arr[0] + " and " + arr[1]; return arr.slice(0, -1).join(", ") + " and " + arr[arr.length - 1]; }

  function optionsFor(q, state, C) {
    C = C || cfg();
    if (q.source === "categories") {
      var cats = C.CATEGORIES.map(function (c) { return { id: c.id, label: c.name, line: q.multiArea && c.desc ? c.desc : c.line, themes: c.themes, img: c.img }; });
      if (q.other) cats.push({ id: q.other.id, label: q.other.label, line: q.other.line, themes: [], other: true });
      return cats;
    }
    if (q.source === "pickedCategories") {
      var pc = areaCats(state);
      return C.CATEGORIES.filter(function (c) { return pc.indexOf(c.id) >= 0; }).map(function (c) { return { id: c.id, label: c.name, line: c.desc || c.line, themes: c.themes, img: c.img }; });
    }
    if (q.source === "contributing") return contributingOptions(state, C);
    if (q.source === "chosenContributing") {
      var picked = (state.answers.s4_connected && state.answers.s4_connected.sel) || [];
      return contributingOptions(state, C).filter(function (o) { return picked.indexOf(o.id) >= 0; });
    }
    if (q.ai) return (q.options || []).map(function (label, i) { return { id: "o" + i, label: label, themes: themesFromText(label, C) }; });
    var list = q.dyn && MBX() ? MBX().options(q.id, state.answers || {}) : q.byCategory ? (q.byCategory[categoryOf(state)] || []) : (q.options || []);
    if (q.other && !list.some(function (o) { return o.id === q.other.id; })) list = list.concat([{ id: q.other.id, label: q.other.label, line: "", themes: [], other: true }]);
    if (q.id === "s1_why" || q.mb) return list.slice();
    return orderByThemes(list, themeScores(state, C));
  }

  // Theme weights from everything they've shared: picks, their own words, kept insights, their category.
  function themeScores(state, C) {
    C = C || cfg();
    var W = C.SCORING.indicatorThemeWeight, s = {};
    function add(list, w) { (list || []).forEach(function (t) { if (C.THEMES[t]) s[t] = (s[t] || 0) + w; }); }
    var cat = C.CATEGORIES.filter(function (c) { return c.id === categoryOf(state); })[0];
    if (cat) add(cat.themes, 1);
    // Secondary areas (also picked on the first question) lightly inform option ordering.
    areaCats(state).forEach(function (id) { if (id === categoryOf(state)) return; var c2 = C.CATEGORIES.filter(function (c) { return c.id === id; })[0]; if (c2) add(c2.themes, 0.5); });
    var answers = state.answers || {};
    Object.keys(answers).forEach(function (qid) {
      var a = answers[qid]; if (!a) return;
      var q = findQuestion(qid, state, C); if (!q || q.source === "categories" || q.type === "sliders") { if (a.written) add(a.written, W.writeIn); return; }
      var opts = optionsForRaw(q, state, C), sel = [].concat(a.sel || []);
      opts.forEach(function (o) { if (sel.indexOf(o.id) >= 0) add(o.themes, W.picked); });
      if (a.written) add(a.written, W.writeIn);
    });
    (state.insights || []).forEach(function (i) { if (i.status === "keep" || i.status === "change") add(i.themes, W.insight); });
    return s;
  }
  function optionsForRaw(q, state, C) {
    if (q.source === "contributing" || q.source === "chosenContributing") return C.CONTRIBUTING;
    if (q.ai) return (q.options || []).map(function (label, i) { return { id: "o" + i, label: label, themes: themesFromText(label, C) }; });
    if (q.dyn && MBX()) return MBX().options(q.id, state.answers || {});
    return q.byCategory ? (q.byCategory[categoryOf(state)] || []) : (q.options || []);
  }
  function orderByThemes(list, scores) {
    return list.map(function (o, i) { var sc = 0; (o.themes || []).forEach(function (t) { sc += scores[t] || 0; }); return { o: o, i: i, sc: sc }; })
      .sort(function (a, b) { return b.sc - a.sc || a.i - b.i; }).map(function (x) { return x.o; });
  }

  // The three things we watch are exactly the success definitions they picked (s2_progress), in their order.
  // A write-in is included as they wrote it. We never swap in different library labels.
  function rebaseList(state) { // indicators for a newly chosen focus that weren't rated at the start of Section 2
    var had = (state.answers && state.answers.s2_baseline && state.answers.s2_baseline.sliders) || {};
    return MBX() ? MBX().indicatorsForIntent(state.answers || {}).filter(function (i) { return !(i.id in had); }) : [];
  }
  function progressPicks(state, C) {
    C = C || cfg();
    var q = findQuestion("s2_progress", state, C), a = (state.answers && state.answers.s2_progress) || {}, out = [];
    if (!q) return out;
    var opts = optionsForRaw(q, state, C), sel = [].concat(a.sel || []);
    sel.forEach(function (id) {
      var o = opts.filter(function (x) { return x.id === id; })[0];
      if (o) out.push({ id: o.id, label: o.label, statement: o.label, themes: o.themes || [], checkIn: o.checkIn || checkInFrom(o.label) });
    });
    if (a.text && clean(a.text)) {
      var label = clean(a.text, 80);
      out.push({ id: "write", label: label, statement: label, themes: themesFromText(label, C), checkIn: checkInFrom(label) });
    }
    // Mind & Body (Dec 10 2026): three personal indicators from rf-mb.js, matched to what they're most ready to change.
    if (!out.length && isMindBodyPath(state) && MBX()) {
      (MBX().intentChanged(state.answers || {}) ? MBX().indicatorsForIntent(state.answers || {}) : MBX().indicatorsFor(state.answers || {})).forEach(function (i) { out.push({ id: i.id, label: i.label, statement: i.label, themes: [], checkIn: i.checkIn, low: i.low, high: i.high }); });
    }
    return out.slice(0, 3);
  }
  function checkInFrom(label) {
    var s = clean(label, 80).replace(/[.?!]+$/, "");
    return s ? "Today, how true was this for you: " + s + "?" : "";
  }
  function pickIndicators(state, C) { return progressPicks(state, C).map(function (x) { return x.id; }); }
  function indicatorById(cat, id, C, state) {
    if (state) {
      var p = progressPicks(state, C).filter(function (x) { return x.id === id; })[0];
      if (p) return p;
    }
    return (C.INDICATORS[cat] || []).filter(function (x) { return x.id === id; })[0];
  }

  function contributingOptions(state, C) {
    C = C || cfg();
    var cat = categoryOf(state);
    if (state.contributing && state.contributing.length) return state.contributing.map(function (id) { return C.CONTRIBUTING.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    // Anything already one of their three indicators is not offered again (no repeats); the rest is ranked by
    // everything they've shared, across all five categories, so related areas can surface.
    var core = progressPicks(state, C).map(function (i) { return i.themes && i.themes[0]; });
    return orderByThemes(C.CONTRIBUTING.filter(function (x) { return core.indexOf(x.themes[0]) < 0; }), themeScores(state, C)).slice(0, 5);
  }

  function tax() { return (typeof window !== "undefined" && window.RH_TAXONOMY) || (typeof globalThis !== "undefined" && globalThis.RH_TAXONOMY) || null; }
  // Narrowing question for a secondary path, built from the approved subcategory list. Single choice.
  function subQuestion(id) {
    var TX = tax(); if (!TX) return null;
    var p = id.slice(4), n = TX.NARROW[p]; if (!n) return null;
    return { id: id, stage: 4, type: "single", subPath: p, prompt: n.prompt, sub: "Pick the one that feels closest.",
      options: n.options.map(function (o) { return { id: o.id, label: o.label, themes: [] }; }) };
  }

  function findQuestion(id, state, C) {
    C = C || cfg();
    if (/^sub_/.test(id)) return subQuestion(id);
    if (/^ai_\d$/.test(id)) { var f = state.ai && state.ai[id.slice(3)]; return f ? { id: id, stage: Number(id.slice(3)), type: "single", prompt: f.prompt, options: f.options, ai: true, writeIn: true } : null; }
    var fq = C.QUESTIONS.filter(function (q) { return q.id === id; })[0] || null;
    if (state && state.answers) categoryOf(state);
    if (fq && fq.mb && state && isMindBodyPath(state) && MBX() && MBX().PROMPTS && MBX().PROMPTS[fq.id]) fq = Object.assign({}, fq, { prompt: MBX().PROMPTS[fq.id] });
    if (fq && fq.mbPrompt && state && isMindBodyPath(state) && MBX()) {
      fq = Object.assign({}, fq, { prompt: fq.mbPrompt, sub: fq.mbSub, writeIn: false });
      if (fq.id === "s3_a") fq.sliders = MBX().universal;
    }
    if (fq && /^mb_link_\d$/.test(fq.id) && state && MBX()) { var LK = MBX().linkFor(state.answers || {}, +fq.id.slice(-1)); if (LK) fq = Object.assign({}, fq, { prompt: LK.prompt }); }
    if (fq && fq.id === "mb_confirm" && state && MBX()) {
      var sg = MBX().suggestion(state.answers || {}), sd = sg && MBX().SUBS[sg];
      if (sd) fq = Object.assign({}, fq, { prompt: "From what you’ve shared, " + sd.heart + " might be at the heart of this. Does that feel right?" });
    }
    return fq;
  }

  function allThemes(state, C) { return Object.keys(themeScores(state, C)); }

  // The ordered questions for THIS member right now. Adapts to answers: skips what they already told us,
  // drops "which would help most" unless they picked two or more, and inserts their AI follow-up.
  function questionList(state, C) {
    C = C || cfg();
    var themes = allThemes(state, C), out = [];
    C.QUESTIONS.forEach(function (q) {
      if (q.skipIfThemes && q.skipIfThemes.some(function (t) { return (state.writtenThemes || []).indexOf(t) >= 0; }) && !(state.answers[q.id])) return;
      if (q.minChosen) { var p = (state.answers.s4_connected && state.answers.s4_connected.sel) || []; if (p.length < q.minChosen) return; }
      if (q.id === "s1_primary" && areaCats(state).length < 2) return; // only ask "which first" when 2+ areas were picked
      if (q.mb && !isMindBodyPath(state)) return; // Mind & Body guided discovery only
      if (isMindBodyPath(state) && MB_REPLACED.indexOf(q.id) >= 0) return; // replaced by the Mind & Body discovery screens
      if (q.id === "mb_confirm" && !(MBX() && MBX().suggestion(state.answers || {}))) return; // only when answers point to a different focus
      if (/^mb_link_\d$/.test(q.id) && !(MBX() && MBX().linkFor(state.answers || {}, +q.id.slice(-1)))) return; // one follow-up per area they picked (max 3)
      if (q.rateOf && !(MBX() && MBX().linkFor(state.answers || {}, +q.rateOf.slice(-1)))) return; // rating slide follows its link slide
      if (q.id === "mb_rebase" && !(MBX() && MBX().intentChanged(state.answers || {}) && rebaseList(state).length)) return; // new focus: rate any new indicators
      out.push(q.id);
      Object.keys(state.ai || {}).forEach(function (st) { if (state.ai[st].after === q.id) out.push("ai_" + st); });
    });
    void themes;
    // Branching (Dec 9 2026): one short narrowing screen for each selected path that is not first,
    // placed after the last stage-4 question and before T4, so no two transitions land back to back.
    var TX = tax();
    if (TX) {
      var prim = categoryOf(state);
      // Dec 9 2026 (j): the first path gets its own narrowing screen too, right after its discovery questions and before T4,
      // then one for each other selected path. Never next to a transition other than the single T4.
      if (TX.NARROW[prim] && !isMindBodyPath(state)) out.push("sub_" + prim);
      areaCats(state).forEach(function (p) { if (p !== prim && TX.NARROW[p]) out.push("sub_" + p); });
    }
    return out;
  }

  function isRated(v) { return v !== "unsure" && v != null && v !== "" && isFinite(Number(v)); }
  function toPct(v, C, sc) { if (!isRated(v)) return null; return Math.round(Number(v) / (sc || C.SCORING.scale) * 100); }
  function avg(list) { return list.length ? list.reduce(function (a, b) { return a + b; }, 0) / list.length : 0; }
  function fmtPct(v) { return v == null ? "—" : v + "%"; }
  function sentence(s) { s = clean(s, 220); if (!s) return ""; s = s.charAt(0).toUpperCase() + s.slice(1); return /[.!?]$/.test(s) ? s : s + "."; }

  function buildDraft(state, aiDraft, C) {
    C = C || cfg();
    var cat = categoryOf(state), scores = themeScores(state, C), a = state.answers || {};
    var names = C.NAMES[cat] || [["", "My Revolution"]], name = names[names.length - 1][1], best = -1;
    names.forEach(function (n) { if (n[0] && (scores[n[0]] || 0) > best) { best = scores[n[0]] || 0; name = n[1]; } });
    var changeQ = findQuestion("s1_change", state, C), changeOpts = optionsForRaw(changeQ, state, C);
    var chosen = changeOpts.filter(function (o) { return ((a.s1_change && a.s1_change.sel) || []).indexOf(o.id) >= 0; });
    var goal = chosen[0] ? sentence(chosen[0].goal) : a.s1_change && a.s1_change.text ? sentence(a.s1_change.text) : "";
    if (!goal && a.s1_area && a.s1_area.text) goal = sentence(a.s1_area.text);
    if (!goal && isMindBodyPath(state)) {
      var moreLabels = mbSel(state, "mb_more").filter(function (id) { return id !== "other"; }).map(function (id) { var o = mbOpt("mb_more", id, C); return o && o.label.replace(/\.$/, ""); }).filter(Boolean);
      if (moreLabels.length) goal = sentence(joinPlain(moreLabels.map(function (x, i) { return i ? x.charAt(0).toLowerCase() + x.slice(1) : x; })));
    }
    var progQ = findQuestion("s2_progress", state, C), progOpts = optionsForRaw(progQ, state, C);
    var prog = progOpts.filter(function (o) { return ((a.s2_progress && a.s2_progress.sel) || []).indexOf(o.id) >= 0; }).map(function (o) { return o.label; });
    var outcome = a.s2_progress && a.s2_progress.text ? sentence(a.s2_progress.text) : prog.map(sentence).join(" ");
    if (!outcome && isMindBodyPath(state)) outcome = sentence(joinPlain(progressPicks(state, C).map(function (i, k) { var l = i.label.replace(/\.$/, ""); return k ? l.charAt(0).toLowerCase() + l.slice(1) : l; })));
    var sliders = Object.assign({}, (a.s2_baseline && a.s2_baseline.sliders) || {}, (a.mb_rebase && a.mb_rebase.sliders) || {}), SCL = mbScale(state, C);
    var indicators = progressPicks(state, C).map(function (ind) {
      var raw = sliders[ind.id], pct = toPct(raw, C, SCL);
      return { id: ind.id, label: ind.label, baseline: pct, raw: isRated(raw) ? Number(raw) : null, low: ind.low || "", high: ind.high || "", unsure: raw === "unsure", checkIn: ind.checkIn || checkInFrom(ind.label) };
    });
    var holisticDetail = {}, hv = [];
    ["s3_a", "s3_b"].forEach(function (qid) { var s = (a[qid] && a[qid].sliders) || {}; Object.keys(s).forEach(function (k) { if (!isRated(s[k])) return; holisticDetail[k] = toPct(s[k], C, SCL); hv.push(s[k]); }); });
    var picked = (a.s4_connected && a.s4_connected.sel) || [], first = a.s4_first && a.s4_first.sel;
    var pats = C.CONTRIBUTING.filter(function (x) { return picked.indexOf(x.id) >= 0; });
    pats.sort(function (x, y) { return (y.id === first) - (x.id === first); });
    var patterns = pats.map(function (x) { return x.label; });
    if (a.s4_connected && a.s4_connected.text) patterns.push(sentence(a.s4_connected.text).replace(/\.$/, "").slice(0, 80));
    var d = {
      category: cat, name: name, goal: goal, outcome: outcome,
      indicators: indicators, baseline: (function () { var r = indicators.map(function (i) { return i.baseline; }).filter(function (v) { return v != null; }); return r.length ? Math.round(avg(r)) : null; })(),
      holistic: hv.length ? Math.round(avg(hv) / SCL * 100) : null, holisticDetail: holisticDetail,
      patterns: patterns.slice(0, 5),
      themes: Object.keys(scores).sort(function (x, y) { return scores[y] - scores[x]; }).slice(0, 8),
      secondaryCategories: areaCats(state).filter(function (id) { return id !== cat; }),
      otherAreaText: (function () { var x = a.s1_area || {}; return areaPicks(state).indexOf("other") >= 0 ? clean(x.otherText || "") : ""; })(),
      customDate: !!state.customDate, targetDate: state.customDate ? state.targetDate : ""
    };
    if (isMindBodyPath(state) && MBX()) { // Mind & Body: the Revolution comes from the full scoring (rf-mb.js)
      var mb = MBX().result(a);
      d.mb = mb; d.name = mb.title; d.focus = mb.focus;
      d.goal = mb.emotionalOutcome.concat(mb.tangibleOutcome).length ? sentence(joinPlain(mb.emotionalOutcome.concat(mb.tangibleOutcome).map(function (x, i) { return i ? x.charAt(0).toLowerCase() + x.slice(1) : x; }))) : d.goal;
      d.outcome = d.goal;
      d.patterns = mb.patterns.slice();
      d.universal = {}; var us = (a.s3_a && a.s3_a.sliders) || {}; MBX().universal.forEach(function (u) { d.universal[u.label] = isRated(us[u.id]) ? Number(us[u.id]) : null; });
    }
    if (aiDraft) { if (aiDraft.name) d.name = aiDraft.name; if (aiDraft.goal) d.goal = sentence(aiDraft.goal); if (aiDraft.outcome && !(a.s2_progress && a.s2_progress.text)) d.outcome = sentence(aiDraft.outcome); }
    return d;
  }

  function torontoToday(now) {
    try { return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now || Date.now())); }
    catch (e) { return new Date(now || Date.now()).toISOString().slice(0, 10); }
  }
  function addDays(day, n) { var p = day.split("-").map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2] + n)).toISOString().slice(0, 10); }
  function fmtDate(day) { if (!/^\d{4}-\d{2}-\d{2}$/.test(day || "")) return ""; var p = day.split("-").map(Number); return new Date(Date.UTC(p[0], p[1] - 1, p[2])).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" }); }
  function suggestedDate(state, C, now) { return state.customDate && state.targetDate ? state.targetDate : addDays(torontoToday(now), (C || cfg()).defaultDays); }

  var engine = { themesFromText: themesFromText, themeScores: themeScores, optionsFor: optionsFor, questionList: questionList, progressPicks: progressPicks, pickIndicators: pickIndicators, contributingOptions: contributingOptions, buildDraft: buildDraft, addDays: addDays, fmtDate: fmtDate, torontoToday: torontoToday, suggestedDate: suggestedDate, categoryOf: categoryOf, findQuestion: findQuestion };

  // ------------------------------------------------------------------ UI (browser only)
  function boot(win) {
    var doc = win.document, C = null, EMAIL = "", rec = null, entryKind = "new", state = null, open = false, busy = false, saveT = 0, flowEl = null, aiDraft = null, synthP = null, mode = "assess";
    var RM = false; try { RM = win.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    function email() { return (typeof win.RH_EMAIL !== "undefined" && win.RH_EMAIL) || (function () { try { return win.localStorage.getItem("rh_member_email") || ""; } catch (e) { return ""; } })(); }
    function lsKey() { return "rh_myrev_" + lc(EMAIL); }
    // Views and stage markers count once per visit, so repainting a screen (edits, taps) doesn't inflate them.
    var ONCE_PER_VISIT = { welcome_view: 1, intro_view: 1, insights_view: 1, reveal_view: 1, confidence_view: 1, light_reveal: 1, dashboard_view: 1, stage_start: 1, stage_complete: 1, transition: 1 }, tracked = {};
    function track(step, extra) {
      if (ONCE_PER_VISIT[step]) { var k = step + ":" + ((extra && extra.stage) || ""); if (tracked[k]) return; tracked[k] = 1; }
      try { if (win.rhActivity && win.rhActivity.myRevolution) win.rhActivity.myRevolution(step, Object.assign({ entry: entryKind }, extra || {})); } catch (e) {} }
    function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    function api(body) {
      return win.fetch("/api/my-revolution", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.assign({ email: EMAIL }, body)) })
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || "Something went wrong."); e.status = r.status; throw e; } return d; }); });
    }
    function freshState() { return { v: 1, entry: entryKind, phase: entryKind === "existing" ? "welcome" : "intro", q: "", answers: {}, ai: {}, acks: {}, insights: [], writtenThemes: [], stagesDone: [], startedAt: "", consent: null }; }
    function hasProgress(s) { return !!(s && s.answers && Object.keys(s.answers).length); }

    function loadScript(src) { return new Promise(function (res, rej) { var s = doc.createElement("script"); s.src = src; s.onload = res; s.onerror = rej; doc.body.appendChild(s); }); }

    function saveLocal() { try { win.localStorage.setItem(lsKey(), JSON.stringify({ at: Date.now(), state: state })); } catch (e) {} }
    function save(now) {
      if (!state || mode !== "assess") return Promise.resolve();
      state.updatedAt = new Date().toISOString(); saveLocal();
      clearTimeout(saveT);
      var go = function () { return api({ action: "save", state: state, entry: entryKind, consent: state.consent == null ? undefined : { history: !!state.consent, at: state.consentAt || "" } }).catch(function () {}); };
      if (now) return go();
      saveT = setTimeout(go, 500); return Promise.resolve();
    }

    // ---------- overlay shell
    function ensureFlow() {
      if (flowEl) return flowEl;
      flowEl = doc.createElement("div"); flowEl.id = "mr-flow"; flowEl.setAttribute("role", "dialog"); flowEl.setAttribute("aria-modal", "true"); flowEl.setAttribute("aria-label", "My Revolution");
      if (RM) flowEl.classList.add("mr-rm");
      doc.body.appendChild(flowEl);
      flowEl.addEventListener("click", onClick); flowEl.addEventListener("input", onInput);
      // Dec 12 2026 (Ray QA): taps during a step's fade-in were lost. Any touch inside the flow finishes the
      // running one-time fade/entry animations at once, so the tap lands on the button in its final place.
      flowEl.addEventListener("pointerdown", function () {
        try {
          if (!flowEl.getAnimations) return;
          flowEl.getAnimations({ subtree: true }).forEach(function (a) {
            try { var t = a.effect && a.effect.getComputedTiming(); if (t && isFinite(t.endTime) && a.playState === "running") a.finish(); } catch (x) {}
          });
        } catch (err) {}
      }, true);
      flowEl.addEventListener("pointerdown", function (e) {
        var b = e.target.closest && e.target.closest("[data-opt],[data-unsure],.mr-chip");
        if (!b || !flowEl.contains(b)) return;
        try { b.focus({ preventScroll: true }); } catch (err) {}
      }, true);
      return flowEl;
    }
    function show() { ensureFlow(); open = true; flowEl.hidden = false; doc.documentElement.classList.add("mr-open"); }
    function hide() { open = false; if (flowEl) { flowEl.hidden = true; flowEl.innerHTML = ""; } doc.documentElement.classList.remove("mr-open", "mr-home"); }
    function paint(html, cls, keepScroll) {
      ensureFlow();
      var y = keepScroll ? flowEl.scrollTop : 0;
      flowEl.className = "mr-screen-" + (cls || "q") + (RM ? " mr-rm" : "");
      flowEl.innerHTML = '<div class="mr-inner' + (keepScroll || RM ? "" : " mr-enter") + '">' + html + "</div>";
      flowEl.scrollTop = keepScroll ? y : 0;
      if (!keepScroll) { var f = flowEl.querySelector("[data-autofocus]"); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }
      if (typeof afterPaintNav === "function") afterPaintNav();
    }
    function orb(level, extra) {
      var lv = Math.max(0, Math.min(1, level || 0)), r = 70, circ = 2 * Math.PI * r;
      return '<div class="mr-orbwrap ' + (extra || "") + '" style="--lit:' + lv.toFixed(2) + '"><svg class="mr-meter" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="' + r + '" class="mr-meter-bg"/><circle cx="80" cy="80" r="' + r + '" class="mr-meter-fg" style="stroke-dasharray:' + circ.toFixed(1) + ';stroke-dashoffset:' + (circ * (1 - lv)).toFixed(1) + '"/></svg><div class="mr-orb" aria-hidden="true"></div></div>';
    }
    var BACK_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
    function backBtn() { return '<button type="button" class="mr-backbtn" data-act="back" aria-label="Back">' + BACK_SVG + "</button>"; }
    // ================= Back navigation (Dec 9 2026) =================
    // Remembers the screens the member actually saw (in state.navSeen, saved with progress) and mirrors them into
    // browser history (same URL, state only) so the phone/browser back gesture does the same as the back arrow.
    var navSilent = false, navPushed = 0, previewNav = [];
    function screenKeyNow() {
      if (!flowEl || flowEl.hidden) return "";
      var cls = flowEl.className || "", c = flowEl.querySelector(".cine");
      if (c) return "cine:" + c.getAttribute("data-cine");
      if (/mr-screen-q\b/.test(cls)) return "q:" + state.q;
      if (/mr-screen-reveal\b/.test(cls)) return mode === "refine" ? "" : "reveal";
      if (/mr-screen-moment\b/.test(cls)) return "moment";
      if (/mr-screen-resume\b/.test(cls)) return "resume";
      if (/mr-screen-confidence\b/.test(cls)) return "confidence";
      if (/mr-screen-light\b/.test(cls)) return "light";
      return "";
    }
    function navList() { if (!Array.isArray(state.navSeen)) state.navSeen = []; return state.navSeen; }
    function histPush(key) {
      try { win.history.pushState({ mmStep: key }, "", win.location.href); navPushed++; } catch (e) {}
    }
    function afterPaintNav() {
      if (navSilent || !state) return;
      var key = screenKeyNow(); if (!key) return;
      if (previewMode) {
        if (!previewNav.length) { if (!win.MM.navBaseSet) { try { win.history.replaceState({ mmStep: "upgrade" }, "", win.location.href); } catch (e) {} win.MM.navBaseSet = true; } previewNav.push(key); histPush(key); return; }
        if (previewNav[previewNav.length - 1] !== key) { previewNav.push(key); histPush(key); }
        return;
      }
      var L = navList();
      if (!L.length) {
        // Base history entry = the upgrade page, so back from Q1 returns there.
        if (!win.MM.navBaseSet) { try { win.history.replaceState({ mmStep: "upgrade" }, "", win.location.href); } catch (e) {} win.MM.navBaseSet = true; }
        L.push(key); save(); histPush(key); return;
      }
      if (L[L.length - 1] === key) return;
      L.push(key); save(); histPush(key);
    }
    function goToUpgrade() {
      state.navSeen = []; save(true);
      hide();
      if (win.MM && win.MM.showUpgrade) win.MM.showUpgrade();
      else win.location.href = "index.html?v=" + ((win.MM && win.MM.V) || "");
    }
    function showScreenKey(key, settled) {
      navSilent = true;
      try {
        var p = String(key || "").split(":");
        if (p[0] === "q") { state.phase = "q"; state.q = p[1]; renderQuestion(); }
        else if (p[0] === "cine") { var cn = p[1] === "w" ? "w" : Number(p[1]); state.phase = "cine"; state.cine = cn; renderCine(cn); if (settled) { var el = flowEl.querySelector(".cine"); if (el) el.classList.add("cine-done"); } }
        else if (p[0] === "reveal") { state.phase = "reveal"; renderReveal(); }
        else if (p[0] === "moment") { state.phase = "moment"; renderMoment(); }
        else if (p[0] === "resume") renderResume();
        else if (p[0] === "light") renderLight();
        else if (p[0] === "confidence") renderConfidence();
      } finally { navSilent = false; }
    }
    function backOne() {
      if (previewMode) {
        var pk0 = screenKeyNow();
        if (pk0 === "reveal") { renderMoment(); return; }
        if (pk0 === "moment") { renderCine(4); var e4 = flowEl.querySelector(".cine"); if (e4) e4.classList.add("cine-done"); return; }
        var c = flowEl.querySelector(".cine"), n = c ? (c.getAttribute("data-cine") === "w" ? 0 : Number(c.getAttribute("data-cine"))) : 1;
        if (n > 1) { renderCine(n - 1); var el = flowEl.querySelector(".cine"); if (el) el.classList.add("cine-done"); return; }
        return goToUpgradePreview();
      }
      var L = navList(), cur = screenKeyNow(), i = L.lastIndexOf(cur);
      if (i < 0) i = L.length - 1;
      if (i <= 0) return goToUpgrade();
      L.length = i; // drop current and anything after
      var prev = L[i - 1]; save();
      showScreenKey(prev, true);
    }
    function goToUpgradePreview() {
      hide();
      if (win.MM && win.MM.showUpgrade) win.MM.showUpgrade();
    }
    function onPopState(e) {
      var st = e.state || {};
      if (navPushed > 0) navPushed--;
      if (st.mmStep === "upgrade") {
        if (previewMode) { goToUpgradePreview(); return; }
        if (open) { state.navSeen = []; save(true); hide(); }
        if (win.MM && win.MM.showUpgrade) win.MM.showUpgrade();
        return;
      }
      if (st.mmStep) {
        if (previewMode) {
          if (st.mmStep === "moment") { renderMoment(); return; }
          if (st.mmStep === "reveal") { renderReveal(); return; }
          var pk = String(st.mmStep).split(":")[1]; var n = pk === "w" ? "w" : Number(pk) || 1; renderCine(n); var el = flowEl.querySelector(".cine"); if (el) el.classList.add("cine-done"); return;
        }
        if (!open) { show(); }
        var L = navList(), i = L.lastIndexOf(st.mmStep);
        if (i >= 0) L.length = i + 1; else L.push(st.mmStep);
        save();
        showScreenKey(st.mmStep, true);
        return;
      }
      // Left our tracked entries (e.g. browser forward into an untracked entry): do nothing special.
    }
    function topbar(back, stage) {
      return '<div class="mr-top mr-headrow">' + backBtn() + (stage ? stageDots(stage) : '<span class="mr-dots-sp"></span>') +
        '<button type="button" class="mr-link mr-savelater" data-act="exit" aria-label="Save and finish later">' + esc(C.COPY.exit) + "</button></div>";
    }
    function stageDots(stage) {
      var h = '<div class="mr-dots" aria-label="Stage ' + stage + ' of 5">';
      for (var i = 1; i <= 5; i++) h += '<span class="' + (i < stage ? "done" : i === stage ? "on" : "") + '"></span>';
      return h + "</div>";
    }

    // ---------- entry screens
    function openFlow(opts) {
      opts = opts || {};
      mode = "assess";
      if (!state) state = freshState();
      show();
      if (rec && rec.status === "confirmed") { mode = "refine"; renderReveal(); return; }
      if (opts.resume !== false && hasProgress(state)) { renderResume(); return; }
      if (state.phase === "q" && state.q) { renderQuestion(); return; }
      begin(); // Dec 8 2026: assessment intro screen removed (Rachael found it repetitive); go straight to the first question
    }
    function renderWelcome() {
      state.phase = "welcome"; track("welcome_view");
      var w = C.COPY.existingWelcome, c = C.COPY.consent;
      paint(orb(0.12, "mr-orb-sm") + '<p class="mr-eyebrow">My Revolution</p><h1 class="mr-h1" data-autofocus tabindex="-1">' + esc(w.title) + '</h1><p class="mr-body">' + esc(w.body) + '</p>' +
        '<div class="mr-consent"><h2 class="mr-h2">' + esc(c.title) + '</h2><p class="mr-body mr-muted">' + esc(c.body) + "</p></div>" +
        '<div class="mr-actions"><button type="button" class="mr-btn" data-act="consent-yes">' + esc(c.yes) + '</button><button type="button" class="mr-btn mr-btn-ghost" data-act="consent-no">' + esc(c.no) + '</button><button type="button" class="mr-link" data-act="later">' + esc(c.later) + "</button></div>", "welcome");
    }
    function renderIntro() {
      state.phase = "intro"; track("intro_view");
      var n = C.COPY.newIntro, thumbs = (C.CATEGORIES || []).map(function (c) { return '<span class="mr-w-th" style="background-image:url(\'' + esc(c.img) + '\')"></span>'; }).join("");
      paint('<div class="mr-top"><span></span><button type="button" class="mr-link" data-act="later">' + esc(n.later) + "</button></div>" + stageDots(0) +
        '<div class="mr-w-card"><div class="mr-w-thumbs" aria-hidden="true">' + thumbs + "</div>" +
        orb(0.12, "mr-orb-sm") + '<p class="mr-eyebrow">My Revolution</p><h1 class="mr-h1" data-autofocus tabindex="-1">' + esc(n.title) + '</h1><p class="mr-body">' + esc(n.body) + '</p><p class="mr-small">' + esc(n.note) + "</p></div>" +
        '<div class="mr-actions"><button type="button" class="mr-btn" data-act="begin">' + esc(n.go) + "</button></div>", "intro");
    }
    function renderResume() {
      var r = C.COPY.resume;
      paint(orb(levelFor(), "mr-orb-sm") + '<h1 class="mr-h1" data-autofocus tabindex="-1">' + esc(r.title) + '</h1><p class="mr-body">' + esc(r.body) + "</p>" +
        '<div class="mr-actions"><button type="button" class="mr-btn" data-act="resume">' + esc(r.go) + '</button><button type="button" class="mr-btn mr-btn-ghost" data-act="restart">' + esc(r.restart) + '</button><button type="button" class="mr-link" data-act="exit">' + esc(C.COPY.exit) + "</button></div>", "resume");
    }
    function loadingScreen(text) { paint(orb(levelFor(), "mr-orb-sm mr-pulse") + '<p class="mr-body mr-center" role="status">' + esc(text) + "</p>", "loading"); }

    function lookBack() {
      state.consent = true; state.consentAt = new Date().toISOString(); track("consent_yes"); save(true);
      loadingScreen("Looking back at what you’ve shared…");
      api({ action: "insights", consent: true }).then(function (d) {
        state.insights = (d.insights || []).map(function (i) { return { text: i.text, themes: i.themes || [], status: "" }; });
        state.suggestedCategory = d.category || null; state.suggestedGoal = d.goal || null;
        renderInsights();
      }).catch(function () { state.insights = []; renderInsights(); });
    }
    function renderInsights(keepScroll) {
      state.phase = "insights"; track("insights_view"); save();
      var I = C.COPY.insights, h = orb(0.18, "mr-orb-sm") + '<h1 class="mr-h1" data-autofocus tabindex="-1">' + esc(I.title) + "</h1>";
      if (!state.insights.length) h += '<p class="mr-body">' + esc(I.none) + "</p>";
      else {
        h += '<p class="mr-body mr-muted">' + esc(I.sub) + '</p><div class="mr-insights">';
        state.insights.forEach(function (ins, i) {
          h += '<div class="mr-insight ' + (ins.status ? "is-" + ins.status : "") + '" data-i="' + i + '">' +
            (ins.status === "editing" ? '<textarea class="mr-input" data-ins-edit="' + i + '" rows="3" aria-label="Change this">' + esc(ins.text) + '</textarea><div class="mr-row"><button type="button" class="mr-chip mr-chip-save" data-act="ins-save" data-i="' + i + '">Save</button></div>'
              : '<p class="mr-ins-text">' + esc(ins.text) + '</p><div class="mr-row">' +
                '<button type="button" class="mr-chip ' + (ins.status === "keep" ? "on" : "") + '" data-act="ins-keep" data-i="' + i + '">' + esc(I.keep) + "</button>" +
                '<button type="button" class="mr-chip ' + (ins.status === "change" ? "on" : "") + '" data-act="ins-change" data-i="' + i + '">' + esc(I.change) + "</button>" +
                '<button type="button" class="mr-chip ' + (ins.status === "leave" ? "on" : "") + '" data-act="ins-leave" data-i="' + i + '">' + esc(I.leave) + "</button></div>") + "</div>";
        });
        h += "</div>";
      }
      h += '<div class="mr-actions"><button type="button" class="mr-btn" data-act="begin">' + esc(C.COPY.next) + '</button><button type="button" class="mr-link" data-act="consent-no">Start fresh instead</button></div>';
      paint(topbar(false) + h, "insights", keepScroll);
    }

    // ---------- questions
    function levelFor() { var d = (state && state.stagesDone) || []; return [0.1, 0.3, 0.55, 0.8, 1][Math.min(4, d.length)]; }
    function list() { return questionList(state, C); }
    function begin() {
      state.phase = "q";
      if (!state.startedAt) { state.startedAt = new Date().toISOString(); track("start"); }
      if (!state.q) state.q = list()[0];
      track("stage_start", { stage: stageOf(state.q) });
      save(true); renderQuestion();
    }
    function stageOf(qid) { var q = findQuestion(qid, state, C); return q ? q.stage : 1; }
    function fill(t) {
      var cat = C.CATEGORIES.filter(function (c) { return c.id === categoryOf(state); })[0];
      return String(t || "").replace("{area}", cat ? cat.name : "this");
    }
    function pickedLabels(qid) {
      var q = findQuestion(qid, state, C), a = state.answers[qid];
      if (!q || !a) return [];
      var opts = optionsForRaw(q, state, C), labs = [];
      opts.forEach(function (o) { if ([].concat(a.sel || []).indexOf(o.id) >= 0) labs.push(o.label); });
      if (a.text && clean(a.text)) labs.push(clean(a.text, 90));
      return labs;
    }
    function youForm(s) {
      s = String(s || "").replace(/[.?!]+$/, "");
      s = s.replace(/\bI am\b/gi, "you are").replace(/\bmyself\b/gi, "yourself").replace(/\bmine\b/gi, "yours").replace(/\bI['’]m\b/g, "you’re").replace(/\bI['’]ve\b/g, "you’ve").replace(/\bI['’]d\b/g, "you’d").replace(/\bI['’]ll\b/g, "you’ll").replace(/\bI\b/g, "you");
      s = s.replace(/\b[Mm]y\b/g, "your").replace(/\bMe\b/g, "you").replace(/\bme\b/g, "you");
      return s;
    }
    function andList(arr) {
      if (!arr.length) return "";
      if (arr.length === 1) return arr[0];
      if (arr.length === 2) return arr[0] + " and " + arr[1];
      return arr.slice(0, -1).join(", ") + ", and " + arr[arr.length - 1];
    }
    function personalLine(q) {
      var ack = state.acks[q.id];
      if (ack) return '<p class="mr-ack">' + esc(ack) + "</p>";
      if (q.id === "mb_when" && MBX()) { // Section 3 opens with their own words from Section 2
        var m0 = mbSel(state, "mb_more").map(function (id) { return MBX().q2(id); }).filter(Boolean)[0];
        if (m0) { var yl = MBX().q2you && MBX().q2you(m0.id), l0 = m0.label.replace(/\.$/, ""); var line = yl ? "You’d love to " + yl + "." : (/^To /.test(l0) ? "You’d love " + youForm(l0.charAt(0).toLowerCase() + l0.slice(1)) + "." : "You’d love to feel " + youForm(l0.charAt(0).toLowerCase() + l0.slice(1)) + "."); return '<p class="mr-ack">' + esc(line) + " Let’s look at what gets in the way.</p>"; }
      }
      if (q.id === "s2_baseline" && isMindBodyPath(state) && MBX()) return '<p class="mr-ack">These are the three things we’ll watch together.</p>';
      if (q.id === "s1_instead") {
        var ch = pickedLabels("s1_change").map(youForm);
        if (ch.length) return '<p class="mr-ack">You’ve shared that ' + esc(andList(ch)) + ". Let’s explore what you’d love to feel instead.</p>";
      }
      if (q.id === "s2_pattern") {
        var goal = (function () { var d = buildDraft(state, null, C); return d.goal || ""; })();
        var inst = pickedLabels("s1_instead").map(youForm);
        if (goal) return '<p class="mr-ack">You want to ' + esc(youForm(goal)) + (inst.length ? ", and feel " + esc(andList(inst)) : "") + ". Let’s look at what keeps happening.</p>";
      }
      if (q.id === "s2_baseline") {
        var prog = pickedLabels("s2_progress");
        if (prog.length) return '<p class="mr-ack">This is how you’ll know it’s working: ' + esc(andList(prog.map(youForm))) + ". Let’s see where you are with each of these right now.</p>";
      }
      return "";
    }
    function renderQuestion() { if (state && state.answers) categoryOf(state);
      var q = findQuestion(state.q, state, C);
      if (!q) { state.q = list()[0]; q = findQuestion(state.q, state, C); }
      if (q.id === "s2_baseline") { var picks = progressPicks(state, C); state.indicators = picks.map(function (x) { return x.id; }); }
      if (q.id === "s4_connected" && !state.contributing) state.contributing = contributingOptions(state, C).map(function (o) { return o.id; });
      var a = state.answers[q.rateOf || q.id] || {}, h = topbar(true, q.stage) + personalLine(q);
      if (q.ky || q.id === "s1_area" || q.id === "s1_primary") h += '<p class="mr-section-label">Getting to Know You</p>';
      if (q.lead) h += '<p class="mr-lead" data-autofocus tabindex="-1">' + esc(q.lead) + "</p>";
      h += '<h1 class="mr-h1 mr-q' + (q.lead ? " mr-q-sub" : "") + '"' + (q.lead ? "" : ' data-autofocus tabindex="-1"') + ">" + esc(fill(q.prompt)) + "</h1>";
      if (q.sub) h += '<p class="mr-small">' + esc(q.sub) + "</p>";
      if (q.type === "sliders") {
        var sl = q.source === "indicators" ? progressPicks(state, C).map(function (ind) { return { id: ind.id, label: ind.label, low: ind.low, high: ind.high }; }) : q.source === "rebase" ? rebaseList(state) : q.sliders;
        var SC = mbScale(state, C), K0 = SC === 10 ? 0 : 1;
        h += '<div class="mr-rates' + (SC === 10 ? " mr-rates-10" : "") + '">';
        sl.forEach(function (s) {
          var raw = a.sliders ? a.sliders[s.id] : undefined, set = isRated(raw), v = set ? Number(raw) : 0;
          h += '<div class="mr-rate' + (set ? " is-set" : "") + '" data-rate-id="' + esc(s.id) + '"><p class="mr-rate-label">' + esc(s.label) + '</p><div class="mr-rate-row" role="radiogroup" aria-label="' + esc(s.label) + '">';
          for (var k = K0; k <= SC; k++) h += '<button type="button" class="mr-rate-n' + (set && v === k ? " on" : "") + '" role="radio" aria-checked="' + (set && v === k) + '" data-rate="' + esc(s.id) + '" data-v="' + k + '">' + k + "</button>";
          h += '</div><div class="mr-rate-ends" aria-hidden="true"><span>' + esc(s.low || (q.id === "s2_baseline" ? "Not at all" : "Very low")) + '</span><span>' + esc(s.high || (q.id === "s2_baseline" ? "Completely" : "Wonderful")) + "</span></div></div>";
        });
        h += "</div>";
      } else if (q.tiles || q.chips) {
        var ksel = a.sel || null, kopts = optionsFor(q, state, C);
        if (q.tiles) {
          h += '<div class="mr-tiles" role="radiogroup" aria-label="' + esc(q.prompt) + '">';
          kopts.forEach(function (o) {
            var on = ksel === o.id;
            h += '<button type="button" class="mr-tile' + (on ? " on" : "") + '" data-opt="' + esc(o.id) + '" role="radio" aria-checked="' + on + '">' +
              '<span class="mr-tile-art" aria-hidden="true">' + KY_FIGURE[o.id] + '</span><span class="mr-tile-l">' + esc(o.label) + '</span>' +
              '<span class="mr-tile-mark" aria-hidden="true"></span></button>';
          });
          h += "</div>";
        } else {
          h += '<div class="mr-kchips" role="radiogroup" aria-label="' + esc(q.prompt) + '">';
          kopts.forEach(function (o) {
            var on = ksel === o.id;
            h += '<button type="button" class="mr-kchip' + (on ? " on" : "") + '" data-opt="' + esc(o.id) + '" role="radio" aria-checked="' + on + '"><span>' + esc(o.label) + '</span><span class="mr-kchip-mark" aria-hidden="true"></span></button>';
          });
          h += "</div>";
        }
      } else if (q.type === "patterns") {
        var pl2 = optionsFor(q, state, C), pa2 = a.pat || {};
        h += '<div class="mr-pats">';
        pl2.forEach(function (o) {
          var v = pa2[o.id];
          h += '<div class="mr-pat' + (v ? " is-set" : "") + '" data-pat-id="' + esc(o.id) + '"><p class="mr-pat-l">' + esc(o.label) + '</p><p class="mr-pat-s">' + esc(o.line) + '</p><div class="mr-pat-row" role="radiogroup" aria-label="' + esc(o.label) + '">' +
            '<button type="button" class="mr-pat-b' + (v === "yes" ? " on" : "") + '" role="radio" aria-checked="' + (v === "yes") + '" data-pat="' + esc(o.id) + '" data-v="yes">Yes, that’s me</button>' +
            '<button type="button" class="mr-pat-b' + (v === "no" ? " on" : "") + '" role="radio" aria-checked="' + (v === "no") + '" data-pat="' + esc(o.id) + '" data-v="no">Not really</button></div></div>';
        });
        h += "</div>";
      } else if (q.type === "rate") {
        /* rating buttons are added below */
      } else if (q.type === "text" || q.type === "number") {
        var fv = a.value != null ? a.value : (q.id === "ky_name" ? mockName() : "");
        h += '<div class="mr-ky-field"><input class="mr-input mr-ky-input" data-ky-field="' + esc(q.id) + '" type="' + (q.type === "number" ? "number" : "text") + '"' +
          (q.type === "number" ? ' inputmode="numeric" min="1" max="120" placeholder="Your age"' : ' autocomplete="given-name" maxlength="40"') +
          ' value="' + esc(fv) + '" aria-label="' + esc(q.prompt) + '"></div>';
      } else {
        var opts = optionsFor(q, state, C), sel = [].concat(a.sel || []);
        h += '<div class="mr-opts' + (q.multiArea || q.source === "pickedCategories" || q.mb ? " mr-opts-compact" : "") + (q.grid2 ? " mr-opts-grid2" : "") + '" role="' + (q.type === "multi" ? "group" : "radiogroup") + '">';
        opts.forEach(function (o) {
          var on = sel.indexOf(o.id) >= 0, sug = q.source === "categories" && state.suggestedCategory === o.id;
          var aic = AREA_ICON[o.id] || (o.other ? AREA_ICON.other : null);
          var thumb = aic ? ('<span class="mr-opt-th mr-opt-art" aria-hidden="true">' + aic + '</span>') : o.img ? ('<span class="mr-opt-th" style="background-image:url(\'' + esc(o.img) + '\')"></span>') : (o.other ? '<span class="mr-opt-th mr-opt-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z" fill="none" stroke="#F0D58A" stroke-width="1.3" stroke-linejoin="round"/><path d="M18.5 16.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="#F0D58A" opacity=".8"/></svg></span>' : "");
          h += '<button type="button" class="mr-opt' + (on ? " on" : "") + (o.img ? " mr-opt-photo" : "") + '" data-opt="' + esc(o.id) + '" role="' + (q.type === "multi" ? "checkbox" : "radio") + '" aria-checked="' + on + '">' +
            thumb + '<span class="mr-opt-txt"><span class="mr-opt-l">' + esc(o.label) + "</span>" + (o.line ? '<span class="mr-opt-s">' + esc(o.line) + "</span>" : "") + (sug ? '<span class="mr-tag">From what you’ve shared</span>' : "") + "</span>" +
            '<span class="mr-opt-mark" aria-hidden="true"></span></button>';
        });
        h += "</div>";
      }
      if (q.type === "rate" && MBX()) { // Question 2, part two (its own slide): how much this area influences what they want to change (0–4)
        var iv = a.sliders && a.sliders.influence, iset = typeof iv === "number";
        h += '<div class="mr-infl' + (iset ? " is-set" : "") + '"><div class="mr-rate mr-infl-rate' + (iset ? " is-set" : "") + '" data-rate-id="influence"><div class="mr-infl-row" role="radiogroup" aria-label="How much this is influencing what you want to change">';
        MBX().RATING.forEach(function (r) { var on = iset && iv === r[0]; h += '<button type="button" class="mr-rate-n mr-infl-b' + (on ? " on" : "") + '" role="radio" aria-checked="' + on + '" data-rate="influence" data-v="' + r[0] + '"><b>' + r[0] + '</b><span>' + esc(r[1]) + '</span></button>'; });
        h += '</div></div></div>';
      }
      if (q.writeIn) h += '<textarea class="mr-input mr-write" rows="2" data-write placeholder="' + esc(C.COPY.writeIn) + '" aria-label="' + esc(C.COPY.writeIn) + '">' + esc(a.text || "") + "</textarea>";
      if (q.other) h += '<textarea class="mr-input mr-write mr-other-text" rows="2" data-other-text placeholder="' + esc(q.other.line) + '" aria-label="' + esc(q.other.line) + '"' + (sel.indexOf(q.other.id) >= 0 ? "" : " hidden") + ">" + esc(a.otherText || "") + "</textarea>";
      h += '<div class="mr-actions mr-bottom-actions' + (q.multiArea || q.source === "pickedCategories" || q.mb ? " mr-sticky-actions" : "") + '"><button type="button" class="mr-btn" data-act="next"' + (canNext(q) ? "" : " disabled") + ">" + esc(C.COPY.next) + "</button></div>";
      paint(h, "q");
    }
    // Getting to Know You: first name. Mock-up default is Sarah; saved in state.profile and mirrored to localStorage for the upgrade page.
    // Pre-fill only a reliable first name from the app (mock: ?name=… sets it; default Sarah). Usernames like "Rachael's butterfly" leave the field empty.
    function reliableName(n) {
      n = String(n || "").trim();
      return /^[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ'’-]{0,19}$/.test(n) && !/['’]s$/i.test(n) ? n.charAt(0).toUpperCase() + n.slice(1) : "";
    }
    function mockName() {
      var n = state && state.profile && state.profile.name;
      if (n) return clean(n, 40);
      var app = null; try { app = win.localStorage.getItem("mm_app_name"); } catch (e) {}
      return reliableName(app == null ? "Sarah" : app);
    }
    function syncName() {
      var n = mockName();
      if (!n) return;
      try { win.localStorage.setItem("mm_first_name", n); } catch (e) {}
      doc.querySelectorAll("[data-mm-name]").forEach(function (el) { el.textContent = n; });
    }
    function canNext(q) {
      var a = state.answers[q.id] || {};
      if (q.allowNone) return true;
      if (q.type === "text") { var nv = a.value != null ? a.value : (q.id === "ky_name" ? mockName() : ""); return !!clean(nv); }
      if (q.type === "number") { var av = Number(a.value); return a.value != null && a.value !== "" && isFinite(av) && av >= 1 && av <= 120; }
      if (q.type === "rate") { var ra = state.answers[q.rateOf] || {}, ir = ra.sliders && ra.sliders.influence; return typeof ir === "number"; }
      if (q.type === "patterns") { var pl = optionsFor(q, state, C), pa = a.pat || {}; return pl.length > 0 && pl.every(function (o) { return pa[o.id] === "yes" || pa[o.id] === "no"; }); }
      if (q.type === "sliders") {
        var sl = q.source === "indicators" ? progressPicks(state, C) : q.source === "rebase" ? rebaseList(state) : (q.sliders || []);
        if (!sl.length) return false;
        return sl.every(function (s) { var v = a.sliders && a.sliders[s.id]; return isRated(v) || v === "unsure"; });
      }
      return [].concat(a.sel || []).length > 0 || !!clean(a.text);
    }
    function flashMax(q) {
      var el = flowEl.querySelector(".mr-max-note");
      if (!el) { el = doc.createElement("p"); el.className = "mr-small mr-max-note"; var acts = flowEl.querySelector(".mr-bottom-actions"); if (acts) acts.insertBefore(el, acts.firstChild); }
      el.textContent = "You can pick up to " + (q.max === 2 ? "two" : "three") + ". Tap one to unselect it first.";
      el.classList.remove("is-show"); void el.offsetWidth; el.classList.add("is-show");
    }
    function ans(qid) { return state.answers[qid] || (state.answers[qid] = {}); }

    // Work out primary + secondary areas after the first (multi-select) question.
    function settleAreas() {
      var a = ans("s1_area"), picks = [].concat(a.sel || []), cats = picks.filter(function (id) { return id !== "other"; });
      var prim = state.answers.s1_primary && state.answers.s1_primary.sel;
      if (cats.length === 1) a.primary = cats[0];
      else if (cats.length >= 2) { if (prim && cats.indexOf(prim) >= 0) a.primary = prim; else if (!(a.primary && cats.indexOf(a.primary) >= 0)) a.primary = null; }
      else if (picks.indexOf("other") >= 0) {
        // "Something else" only: infer the closest area from their words; if nothing matches, Energy & Frequency (existing default).
        var inf = inferCategory(clean(a.otherText || "")); state.inferredCategory = inf; a.primary = inf;
      }
      state.secondaryAreas = cats.filter(function (id) { return id !== a.primary; });
      state.otherAreaText = picks.indexOf("other") >= 0 ? clean(a.otherText || "") : "";
      state.draft = null;
    }
    function goNext() {
      if (busy) return;
      var q = findQuestion(state.q, state, C), a = ans(q.id);
      if (q.type === "sliders" && !canNext(q)) return;
      var text = clean(a.text);
      var after = function () {
        if (q.id === "s1_area" && !a.sel && text) state.inferredCategory = inferCategory(text);
        if (q.id === "ky_name") { var nm = a.value != null ? clean(a.value, 40) : mockName(); a.value = nm || "Sarah"; state.profile = state.profile || {}; state.profile.name = a.value; syncName(); try { if (win.MYREV_LIVE && win.MYREV_LIVE.track && a.value) win.MYREV_LIVE.track("name_saved"); } catch (e) {} }
        if (q.id === "s1_area") { state.indicators = null; state.contributing = null; settleAreas(); }
        if (q.id === "s1_primary") { var pa = ans("s1_area"); if (a.sel && !Array.isArray(a.sel)) pa.primary = a.sel; settleAreas(); }
        var L = list(), i = L.indexOf(q.id), next = L[i + 1];
        save();
        if (!next) { var cz0 = cineAfter(q.id, null); if (cz0) return showCine(cz0, null); finishStage(q.stage, null); return; }
        var ns = stageOf(next);
        var cz = cineAfter(q.id, next);
        if (cz) { if (ns !== q.stage && state.stagesDone.indexOf(q.stage) < 0) state.stagesDone.push(q.stage); state.q = next; return showCine(cz, next); }
        if (ns !== q.stage) { finishStage(q.stage, next); return; }
        state.q = next; renderQuestion();
      };
      if (text && text !== a.adapted) {
        a.adapted = text; a.written = themesFromText(text, C); track("write_in", { stage: q.stage });
        var wantFollow = !q.ai && !(state.ai && state.ai[q.stage]) && q.stage <= 4;
        busy = true; loadingScreen("Taking that in…");
        var timer = new Promise(function (res) { setTimeout(function () { res(null); }, 9000); });
        Promise.race([api({ action: "adapt", prompt: fill(q.prompt), text: text, category: categoryOf(state), wantFollowUp: wantFollow }).catch(function () { return null; }), timer]).then(function (d) {
          busy = false;
          if (d) {
            a.written = uniq((a.written || []).concat(d.themes || []));
            if (d.followUp && wantFollow) state.ai[q.stage] = { after: q.id, prompt: d.followUp.prompt, options: d.followUp.options };
          }
          state.writtenThemes = uniq((state.writtenThemes || []).concat(a.written || []));
          var L = list(), next = L[L.indexOf(q.id) + 1];
          if (next) state.acks[next] = (d && d.ack) || ("You said: “" + text.slice(0, 90) + (text.length > 90 ? "…" : "") + "”");
          after();
        });
        return;
      }
      after();
    }
    function inferCategory(text) {
      var th = themesFromText(text, C), best = "", bs = 0;
      C.CATEGORIES.forEach(function (c) { var s = 0; c.themes.forEach(function (t) { if (th.indexOf(t) >= 0) s++; }); if (s > bs) { bs = s; best = c.id; } });
      return best || state.suggestedCategory || "energy-frequency";
    }
    function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
    function goBack() {
      var L = list(), i = L.indexOf(state.q);
      if (i <= 0) return;
      state.q = L[i - 1]; save(); renderQuestion();
    }

    function finishStage(stage, next) {
      if (state.stagesDone.indexOf(stage) < 0) state.stagesDone.push(stage);
      track("stage_complete", { stage: stage });
      state.q = next || state.q;
      if (stage >= 4 || !next) { startSynthesis(); state.phase = "moment"; return renderMoment(); } // Dec 12 2026: the last answer goes straight to the reveal (the "Progress isn\u2019t about perfection" screen with "Reveal My Revolution" is skipped)
      state.phase = "transition"; state.transitionFor = stage; save(true); renderTransition(stage);
    }
    // Mind & Body: personalized "direction" message from their discovery answers (rule-based, no AI).
    function mbRevealCopy() { if (state && state.answers) categoryOf(state);
      var struggles = mbSel(state, "mb_struggle").filter(function (id) { return id !== "other"; });
      var stOpts = struggles.map(function (id) { return mbOpt("mb_struggle", id, C); }).filter(Boolean);
      var stOther = (state.answers.mb_struggle && clean(state.answers.mb_struggle.otherText || "")) || "";
      var said = stOpts.map(function (o) { return o.say; });
      var told;
      if (said.length) told = "You’ve told us you’re " + joinPlain(said) + ".";
      else if (stOther) told = "You shared that you want to change “" + stOther.replace(/\.$/, "") + "”.";
      else told = "You’ve told us you’re ready for a change.";
      var dur = mbSel(state, "mb_duration")[0];
      if (dur === "year") told = told.replace(/\.$/, "") + ", and you’ve been feeling this way for about a year.";
      if (dur === "long") told = told.replace(/\.$/, "") + ", and you’ve been carrying this for a long time.";
      var mores = mbSel(state, "mb_more").filter(function (id) { return id !== "other"; }).map(function (id) { var o = mbOpt("mb_more", id, C); return o && o.feel; }).filter(Boolean);
      var feels = mores.length ? joinPlain(mores) : "more like yourself";
      var together = "Together, we’ll explore what could help you feel " + (/^more /.test(feels) ? "" : "more ") + feels + " in your everyday life.";
      var title = (stOpts[0] && stOpts[0].title) || "Let’s make more room for you.";
      return { title: title, told: told, together: together, gold: "Small shifts matter. We’re here for the journey, not perfection.", button: "Let’s Go Deeper" };
    }
    // ================= Cinematic transitions (Dec 8 2026, Mind & Body path) =================
    // Four full-screen moments: 1 breath (after discovery), 2 starting point (after baseline),
    // 3 constellation (before life-as-a-whole questions), 4 trajectory (before the reveal).
    // Rule-based copy from stored answers only. Tap anywhere to skip; button appears after the animation settles.
    var previewMode = false, previewExample = false;
    var CINE_STRUGGLE = {
      exhausted: "Exhaustion", mind: "A busy mind or overwhelm", tension: "Tension or feeling disconnected",
      prioritize: "Putting yourself last", not_myself: "Big emotions or not feeling like yourself",
      // older saved answers
      disconnected: "Feeling disconnected from your body", overwhelm: "Overwhelm", emotions: "Big emotions"
    };
    var CINE_DESIRE = {
      rested: ["Feeling rested and energized", "moon"], body_connected: ["Feeling at home in my body", "leaf"],
      quiet_mind: ["A quiet mind, calm when life gets busy", "cloud"], present: ["Feeling balanced, present and enjoying life", "sun"],
      time_self: ["More time and energy for myself", "heart"],
      // older saved answers
      balanced: ["Feeling emotionally balanced", "wave"], calm_busy: ["Feeling calm when life gets busy", "wave"], trust_body: ["Trusting what your body needs", "spark"]
    };
    var CINE_PREF = {
      exhausted: ["rested", "time_self"], mind: ["quiet_mind", "present"],
      tension: ["body_connected", "quiet_mind", "rested"], prioritize: ["time_self", "body_connected"],
      not_myself: ["present", "time_self", "body_connected"],
      disconnected: ["body_connected", "present"], overwhelm: ["quiet_mind", "present"], emotions: ["present", "quiet_mind"]
    };
    var CINE_ICON = {
      moon: '<path d="M15.5 4.5a7.5 7.5 0 1 0 4 12.6A6.5 6.5 0 0 1 15.5 4.5z"/>',
      leaf: '<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>',
      cloud: '<path d="M7 17h10a3.5 3.5 0 0 0 0-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 7 17z"/>',
      wave: '<path d="M3 10c3-3 6 3 9 0s6-3 9 0"/><path d="M3 15c3-3 6 3 9 0s6-3 9 0"/>',
      sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
      heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
      spark: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'
    };
    var BUTTERFLY = '<svg viewBox="0 0 24 24" aria-hidden="true"><g class="cine-bfly-l"><ellipse transform="rotate(-28 7.5 8.4)" cx="7.5" cy="8.4" rx="6.4" ry="4.3"/><ellipse transform="rotate(32 8 16)" cx="8" cy="16" rx="4.4" ry="3.2"/></g><g class="cine-bfly-r"><ellipse transform="rotate(28 16.5 8.4)" cx="16.5" cy="8.4" rx="6.4" ry="4.3"/><ellipse transform="rotate(-32 16 16)" cx="16" cy="16" rx="4.4" ry="3.2"/></g><ellipse class="cine-bfly-b" cx="12" cy="12.2" rx="1.15" ry="5.6"/></svg>';
    function cineIcon(k) { return '<svg class="cine-ic" viewBox="0 0 24 24" aria-hidden="true">' + (CINE_ICON[k] || CINE_ICON.spark) + "</svg>"; }
    function cineDust(n) {
      var h = "";
      for (var i = 0; i < n; i++) {
        var x = (i * 37 + 11) % 100, y = (i * 53 + 7) % 100, s = 2 + (i % 3), t = 9 + (i % 5) * 2.2, d = -((i * 1.7) % 9);
        h += '<i class="cine-loop" style="left:' + x + "%;top:" + y + "%;--s:" + s + "px;--t:" + t.toFixed(1) + "s;--d:" + d.toFixed(1) + 's"></i>';
      }
      return '<div class="cine-dust" aria-hidden="true">' + h + "</div>";
    }
    function cineShell(n, inner, btn) {
      return '<div class="cine cine-' + n + '" data-cine="' + n + '">' +
        '<div class="cine-bg" aria-hidden="true"></div>' + (n === "w" ? "" : cineDust(n === 3 ? 26 : 14)) +
        (n === "w" ? '<div class="cw-intro" aria-hidden="true"><i class="cw-i-ring"></i><i class="cw-i-light"></i><i class="cw-i-burst"></i><i class="cw-i-burst b2"></i></div>' : "") +
        '<div class="cine-top">' + backBtn() + (previewExample ? '<span class="cine-tag">Example preview</span>' : "") + "<span></span>" +
        (previewMode ? "<span></span>" : '<button type="button" class="mr-link cine-exit" data-act="exit">' + esc(C.COPY.exit) + "</button>") + "</div>" +
        '<div class="cine-stage">' + inner + "</div>" +
        '<div class="cine-cta"><p class="cine-hint" aria-hidden="true">Tap anywhere to skip</p>' +
        '<button type="button" class="mr-btn cine-btn" data-act="cine-go" data-n="' + n + '">' + esc(btn) + "</button></div></div>";
    }
    function cinePairs() { if (state && state.answers) categoryOf(state);
      var st = mbSel(state, "mb_struggle"), more = mbSel(state, "mb_more").filter(function (id) { return id !== "other"; });
      var used = {}, out = [];
      st.forEach(function (sid) {
        var q1o = MBX() && MBX().q1(sid), from = sid === "other" ? clean((state.answers.mb_struggle || {}).otherText || "", 42) : ((q1o && q1o.cine) || CINE_STRUGGLE[sid]);
        if (!from) return;
        var pick = (CINE_PREF[sid] || []).filter(function (d) { return more.indexOf(d) >= 0 && !used[d]; })[0] || more.filter(function (d) { return !used[d]; })[0];
        var to = null, ic = "spark";
        if (pick) { used[pick] = 1; var q2o = MBX() && MBX().q2(pick); var dz = q2o ? [q2o.label, q2o.ic] : CINE_DESIRE[pick]; if (dz) { to = dz[0]; ic = dz[1]; } }
        else if (mbSel(state, "mb_more").indexOf("other") >= 0 && !used.other) { var ot = clean((state.answers.mb_more || {}).otherText || "", 42); if (ot) { used.other = 1; to = ot; } }
        if (to) out.push({ from: from, to: to, ic: ic });
      });
      return out.slice(0, 3);
    }
    function cine1() {
      var m = mbRevealCopy(), n = mbSel(state, "mb_struggle").length, dur = state.answers.mb_duration ? mbSel(state, "mb_duration")[0] : "";
      // The body already ends "make more room for you", so swap a title that would repeat it.
      if (/more room/.test(m.title)) { var f0 = mbSel(state, "mb_struggle")[0]; m.title = f0 === "prioritize" ? "It’s your turn now." : "Let’s help you feel rested again."; }
      var when = dur === "year" || dur === "long" ? " for quite some time" : dur === "months" ? " for a while" : "";
      var body = (n >= 2 ? "You’ve been carrying a lot" : "You’ve been carrying this") + when + ". Together, let’s make more room for you.";
      var pairs = cinePairs();
      if (!isMindBodyPath(state)) { // other paths don't have the Mind & Body discovery answers: neutral breath copy, no pairs
        m = { title: "Let’s take a breath.", button: m.button, gold: m.gold };
        body = "You’ve shared what you want to change. Let’s go a little deeper.";
        pairs = [];
      }
      var rows = pairs.map(function (p, i) {
        return '<li class="cine-pair" style="--i:' + i + '"><span class="cine-from">' + esc(p.from) + '</span><span class="cine-arrow" aria-hidden="true">→</span><span class="cine-to">' + cineIcon(p.ic) + "<b>" + esc(p.to) + "</b></span></li>";
      }).join("");
      var inner = '<div class="c1-orbwrap" aria-hidden="true"><div class="c1-halo"></div><div class="c1-ring"></div><div class="c1-orb"><div class="c1-core cine-loop"></div></div>' +
        '<p class="c1-breath"><span class="c1-in">Breathe in…</span><span class="c1-out">and out</span></p></div>' +
        '<h1 class="cine-title c1-t" data-autofocus tabindex="-1">' + esc(m.title) + "</h1>" +
        '<p class="cine-body c1-b">' + esc(body) + "</p>" +
        (rows ? '<div class="cine-box c1-box"><p class="cine-eyebrow">What you want to change</p><ul class="cine-pairs">' + rows + "</ul></div>" : "") +
        '<p class="cine-note c1-note">' + esc(m.gold) + "</p>";
      return cineShell(1, inner, m.button);
    }
    function cine2() {
      var sl = (state.answers.s2_baseline && state.answers.s2_baseline.sliders) || {};
      var bars = progressPicks(state, C).map(function (ind, i) {
        var raw = sl[ind.id], set = isRated(raw), v = set ? Number(raw) : 0, pct = Math.max(4, Math.round(v / mbScale(state, C) * 100));
        return '<div class="c2-bar" style="--i:' + i + ";--w:" + (set ? pct : 0) + '%"><div class="c2-bar-t"><span>' + esc(ind.label) + "</span><b>" + (set ? v + "/" + mbScale(state, C) : esc(C.COPY.notSure)) + '</b></div><div class="c2-track' + (set ? "" : " is-unsure") + '"><span></span></div></div>';
      }).join("");
      var inner = '<div class="c2-sky" aria-hidden="true"><div class="c2-glow"></div><div class="c2-drop"></div><div class="c2-horizon"></div><i class="c2-ripple"></i><i class="c2-ripple"></i><i class="c2-ripple"></i></div>' +
        '<h1 class="cine-title c2-t" data-autofocus tabindex="-1">Every transformation has a starting point.</h1>' +
        '<p class="cine-body c2-b">This is where you are today. A starting point, not a judgment.</p>' +
        (bars ? '<div class="cine-box c2-box">' + bars + "</div>" : "") +
        '<p class="cine-body cine-small c2-f">Next, let’s look at the rest of your life, too.</p>';
      return cineShell(2, inner, "Continue");
    }
    function cine3() {
      var nodes = [["Energy", 62, 62], ["Confidence", 258, 62], ["Sleep", 62, 238], ["Joy", 258, 238]], cx = 160, cy = 150;
      var defs = "", threads = "", ring = "", nd = "", shim = "";
      nodes.forEach(function (n, i) {
        defs += '<mask id="c3m' + i + '" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="300"><line class="c3-draw" style="--i:' + i + '" x1="' + cx + '" y1="' + cy + '" x2="' + n[1] + '" y2="' + n[2] + '" pathLength="1" stroke="#fff" stroke-width="6"/></mask>';
        threads += '<line class="c3-thread" mask="url(#c3m' + i + ')" x1="' + cx + '" y1="' + cy + '" x2="' + n[1] + '" y2="' + n[2] + '"/>';
        nd += '<g class="c3-node" style="--i:' + i + '"><circle cx="' + n[1] + '" cy="' + n[2] + '" r="36"/><text x="' + n[1] + '" y="' + (n[2] + 4) + '" text-anchor="middle"' + (n[0].length > 7 ? ' class="c3-long"' : "") + '>' + n[0] + "</text></g>";
        shim += '<i class="c3-shim cine-loop" style="--i:' + i + ";offset-path:path('M" + cx + " " + cy + " L" + n[1] + " " + n[2] + "')\"></i>";
      });
      var rp = [[0, 1], [1, 3], [3, 2], [2, 0]];
      rp.forEach(function (p, k) {
        var a = nodes[p[0]], b = nodes[p[1]];
        defs += '<mask id="c3r' + k + '" maskUnits="userSpaceOnUse" x="0" y="0" width="320" height="300"><line class="c3-draw c3-draw-r" style="--i:' + k + '" x1="' + a[1] + '" y1="' + a[2] + '" x2="' + b[1] + '" y2="' + b[2] + '" pathLength="1" stroke="#fff" stroke-width="6"/></mask>';
        ring += '<line class="c3-thread c3-ring" mask="url(#c3r' + k + ')" x1="' + a[1] + '" y1="' + a[2] + '" x2="' + b[1] + '" y2="' + b[2] + '"/>';
      });
      var svg = '<div class="c3-wrap" aria-hidden="true"><svg class="c3-svg" viewBox="0 0 320 300" width="320" height="300"><defs>' + defs + '<radialGradient id="c3g"><stop offset="0" stop-color="#FFF4D0"/><stop offset=".55" stop-color="#E8C873"/><stop offset="1" stop-color="#B8893A"/></radialGradient></defs>' +
        ring + threads + nd + '<g class="c3-center"><circle class="c3-glow cine-loop" cx="' + cx + '" cy="' + cy + '" r="58"/><circle class="c3-core" cx="' + cx + '" cy="' + cy + '" r="46"/><text x="' + cx + '" y="' + (cy - 3) + '" text-anchor="middle">YOUR</text><text x="' + cx + '" y="' + (cy + 12) + '" text-anchor="middle">REVOLUTION</text></g></svg>' + shim + "</div>";
      var inner = '<h1 class="cine-title c3-t" data-autofocus tabindex="-1">Everything is connected.</h1>' +
        '<p class="cine-body c3-b">Your energy, emotions, thoughts and daily experiences can influence one another.</p>' + svg +
        '<p class="cine-body cine-small c3-f">Next, let’s see which of these might be connected to what you want to change.</p>';
      return cineShell(3, inner, "Let’s Connect the Dots");
    }
    function cine4() {
      var pts = [[20, 172], [44, 150], [64, 160], [90, 128], [110, 142], [136, 112], [156, 124], [182, 94], [202, 106], [228, 76], [248, 88], [274, 60], [292, 68], [310, 42]];
      var d = "M" + pts.map(function (p) { return p[0] + "," + p[1]; }).join(" L");
      var grid = "";
      for (var g = 0; g < 5; g++) grid += '<line class="c4-grid" x1="10" x2="320" y1="' + (30 + g * 38) + '" y2="' + (30 + g * 38) + '"/>';
      var rays = "";
      for (var r = 0; r < 10; r++) rays += '<line class="c4-ray" style="--r:' + (r * 36) + 'deg" x1="310" y1="30" x2="310" y2="20"/>';
      var svg = '<div class="c4-wrap" aria-hidden="true"><svg class="c4-svg" viewBox="0 0 330 200" width="330" height="200"><defs><linearGradient id="c4a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" class="c4-a0"/><stop offset="1" class="c4-a1"/></linearGradient>' +
        '<mask id="c4am" maskUnits="userSpaceOnUse" x="0" y="0" width="330" height="200"><rect class="c4-arev" x="0" y="0" width="330" height="200" fill="#fff"/></mask><mask id="c4tm" maskUnits="userSpaceOnUse" x="0" y="0" width="330" height="200"><line class="c4-tdraw" x1="20" y1="172" x2="310" y2="42" pathLength="1" stroke="#fff" stroke-width="6"/></mask></defs>' + grid +
        '<path class="c4-area" mask="url(#c4am)" d="' + d + ' L310,190 L20,190 Z" fill="url(#c4a)"/>' +
        '<line class="c4-trend" mask="url(#c4tm)" x1="20" y1="172" x2="310" y2="42"/>' +
        '<path class="c4-line" d="' + d + '" pathLength="1"/>' +
        '<circle class="c4-start" cx="20" cy="172" r="5"/><g class="c4-burst">' + rays + '</g><circle class="c4-end" cx="310" cy="42" r="7"/></svg>' +
        '<span class="c4-lab c4-lab-s">Your starting point</span><span class="c4-lab c4-lab-e">Your journey</span><span class="c4-bfly">' + BUTTERFLY + "</span></div>";
      var inner = '<h1 class="cine-title c4-t" data-autofocus tabindex="-1">Progress isn’t about perfection.</h1>' +
        '<p class="cine-body c4-b">Some days will feel easier than others. What matters is the overall direction you’re moving in.</p>' + svg +
        '<p class="cine-cap c4-cap">Illustrative journey, not a prediction.</p>' +
        '<p class="cine-note c4-note">We measure the trajectory of your transformation, not the perfection of your days.</p>';
      return cineShell(4, inner, "Reveal My Revolution");
    }
    // Dec 9 2026: one cinematic break between question sections, never two in a row.
    // Mind & Body:  Q1 (+which first) → discovery (struggles, more of, why) → T1 → duration/tried/impact/obstacles → baseline
    //               → T2 → life as a whole (s3) → T3 → connected (s4) → T4 → result
    // Other paths:  Q1 (+which first) + stage 1 → T1 → stage 2 incl. baseline → T2 → s3 → T3 → s4 → T4 → result
    function cineAfter(qid, next) {
      if (qid === "s1_primary" || (qid === "s1_area" && next !== "s1_primary")) return "w"; // welcome moment after the area picker
      if (isMindBodyPath(state)) {
        if (qid === "mb_why") return 1;
        // Dec 11 2026: the "Every transformation has a starting point." screen (cine 2) is removed for Mind & Body; its baselines are still saved by s2_baseline.
        if (qid === "s3_a" || qid === "s3_b") return 3;
        if (!next && (/^mb_(zoom|link_\d|intent|rebase|confirm)$/.test(qid) || qid === "s4_connected" || qid === "s4_first" || /^sub_/.test(qid))) return 4;
        return 0;
      }
      if (!next && /^sub_/.test(qid)) return 4;
      if (qid === "s1_why") return 1;
      if (qid === "s2_baseline") return 2;
      if (qid === "s3_b") return 3;
      if (!next && stageOf(qid) === 4) return 4;
      return 0;
    }
    function showCine(n, next) {
      if (n === 4 && !previewMode) { startSynthesis(); state.phase = "moment"; save(true); return renderMoment(); } // Dec 12 2026: straight to the reveal
      state.cine = n; state.cineNext = next || null;
      state.phase = "cine"; save(true);
      renderCine(n);
    }
    // Area picker icons (Dec 9 2026): custom illustrated motifs replace the photos in the card thumbnails.
    var AREA_ICON = {"mind-body": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><defs><radialGradient id=\"ai_mb\" cx=\"36%\" cy=\"30%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#FFF6E6\"/><stop offset=\"1\" stop-color=\"#D3E9DF\"/></radialGradient><linearGradient id=\"ai_mbg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF3C4\"/><stop offset=\".5\" stop-color=\"#EBCB78\"/><stop offset=\"1\" stop-color=\"#C2913A\"/></linearGradient><linearGradient id=\"ai_mbp\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FAD9C8\"/><stop offset=\"1\" stop-color=\"#EEB49A\"/></linearGradient><radialGradient id=\"ai_mbh\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#FFF8DC\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#F0D58A\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"32\" cy=\"32\" r=\"31\" fill=\"url(#ai_mb)\"/><circle cx=\"32\" cy=\"32\" r=\"28.5\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".55\" stroke-width=\"1\"/><circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".22\" stroke-width=\".6\"/><circle cx=\"31\" cy=\"33\" r=\"17\" fill=\"url(#ai_mbh)\" opacity=\".7\"/><path d=\"M30 50 C20 43 11 37 11 28 C11 22.5 15.5 18.5 20.5 18.5 C25 18.5 28.3 21 30 25 C31.7 21 35 18.5 39.5 18.5 C44.5 18.5 49 22.5 49 28 C49 37 40 43 30 50 Z\" fill=\"url(#ai_mbp)\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M18 26 C18.5 23.5 20 22.3 22.5 22.3\" fill=\"none\" stroke=\"#FFFFFF\" stroke-width=\"1.6\" stroke-linecap=\"round\" opacity=\".8\"/><path d=\"M30 47 C30.5 40 33 33 39 27\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1.5\" stroke-linecap=\"round\"/><path d=\"M39 27 C41 18.5 48 13.5 55 13 C55.5 20.5 50.5 27.5 42.5 28.5 C41 28.7 39.8 28 39 27 Z\" fill=\"#8FC4AE\" stroke=\"#1F4F4C\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><path d=\"M40.5 26 L52.5 15\" stroke=\"#E8C873\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><path d=\"M44 23.5 L45 19.5 M47 21 L49.5 20.5\" stroke=\"#E8C873\" stroke-width=\".9\" stroke-linecap=\"round\"/><g transform=\"translate(13 46) scale(0.75)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#C9A24F\"/></g></svg>", "spiritual-gifts": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><defs><radialGradient id=\"ai_sg\" cx=\"36%\" cy=\"30%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#F6F3FC\"/><stop offset=\"1\" stop-color=\"#D5DDF0\"/></radialGradient><linearGradient id=\"ai_sgg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF3C4\"/><stop offset=\".5\" stop-color=\"#EBCB78\"/><stop offset=\"1\" stop-color=\"#C2913A\"/></linearGradient><linearGradient id=\"ai_sgp\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FAD9C8\"/><stop offset=\"1\" stop-color=\"#EEB49A\"/></linearGradient><radialGradient id=\"ai_sgh\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#FFF8DC\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#F0D58A\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"32\" cy=\"32\" r=\"31\" fill=\"url(#ai_sg)\"/><circle cx=\"32\" cy=\"32\" r=\"28.5\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".55\" stroke-width=\"1\"/><circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".22\" stroke-width=\".6\"/><circle cx=\"33\" cy=\"33\" r=\"20\" fill=\"url(#ai_sgh)\" opacity=\".55\"/><path d=\"M37 9.5 C24.5 12 18 22.5 19.5 34.5 C21 45.5 31 53.5 42 52 C47.5 51.2 52 48.5 55 44.5 C45.5 47 35.5 41.5 34 31.5 C32.8 23.5 37 15 44 11.5 C41.7 10.2 39.3 9.5 37 9.5 Z\" fill=\"url(#ai_sgg)\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M40 31.5 C43 27.5 49 27.5 52 31.5 C49 35.5 43 35.5 40 31.5 Z\" fill=\"#FFFDF6\" stroke=\"#1F4F4C\" stroke-width=\"1.4\" stroke-linejoin=\"round\"/><circle cx=\"46\" cy=\"31.5\" r=\"2.1\" fill=\"#1F4F4C\"/><circle cx=\"46.7\" cy=\"30.8\" r=\".7\" fill=\"#FFFFFF\"/><g transform=\"translate(50 16) scale(1.25)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#C9A24F\"/></g><g transform=\"translate(13 18) scale(0.95)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#C9A24F\"/></g><g transform=\"translate(14 44) scale(1.05)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#C9A24F\"/></g><g transform=\"translate(55 24) scale(0.6)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#E7A88E\"/></g></svg>", "money-receiving": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><defs><radialGradient id=\"ai_mn\" cx=\"36%\" cy=\"30%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#FFF7DE\"/><stop offset=\"1\" stop-color=\"#F4DFBE\"/></radialGradient><linearGradient id=\"ai_mng\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF3C4\"/><stop offset=\".5\" stop-color=\"#EBCB78\"/><stop offset=\"1\" stop-color=\"#C2913A\"/></linearGradient><linearGradient id=\"ai_mnp\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FAD9C8\"/><stop offset=\"1\" stop-color=\"#EEB49A\"/></linearGradient><radialGradient id=\"ai_mnh\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#FFF8DC\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#F0D58A\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"32\" cy=\"32\" r=\"31\" fill=\"url(#ai_mn)\"/><circle cx=\"32\" cy=\"32\" r=\"28.5\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".55\" stroke-width=\"1\"/><circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".22\" stroke-width=\".6\"/><circle cx=\"32\" cy=\"21\" r=\"16\" fill=\"url(#ai_mnh)\"/><circle cx=\"32\" cy=\"21\" r=\"9.8\" fill=\"url(#ai_mng)\" stroke=\"#1F4F4C\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"21\" r=\"6.9\" fill=\"none\" stroke=\"#FFF8DC\" stroke-width=\"1.1\" opacity=\".9\"/><path d=\"M32 14.4l1.5 3.2 3.5.45-2.55 2.4.6 3.5-3.05-1.7-3.05 1.7.6-3.5-2.55-2.4 3.5-.45z\" fill=\"#FFF8DC\"/><path d=\"M8 38 C7 35 9.5 33 12 34.5 L17 37.5 C20 39 24 40 28 40.2 L30.5 40.4 C32 40.5 32.5 42 32 44 L31.5 53.5 C31.5 55.5 30 56.8 28 56.5 C20.5 55.5 14.5 52 10.8 46.5 C9.3 44 8.4 40.8 8 38 Z\" fill=\"url(#ai_mnp)\" stroke=\"#1F4F4C\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M56 38 C57 35 54.5 33 52 34.5 L47 37.5 C44 39 40 40 36 40.2 L33.5 40.4 C32 40.5 31.5 42 32 44 L32.5 53.5 C32.5 55.5 34 56.8 36 56.5 C43.5 55.5 49.5 52 53.2 46.5 C54.7 44 55.6 40.8 56 38 Z\" fill=\"url(#ai_mnp)\" stroke=\"#1F4F4C\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M17.5 37.8 L19.5 43.5 M22.5 39.3 L23.5 44.8 M27 40.1 L27.3 45.3\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1\" stroke-linecap=\"round\" opacity=\".55\"/><path d=\"M46.5 37.8 L44.5 43.5 M41.5 39.3 L40.5 44.8 M37 40.1 L36.7 45.3\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1\" stroke-linecap=\"round\" opacity=\".55\"/><path d=\"M9.2 35.5 C10 31.5 13.5 30 15.8 32 C17.2 33.2 16.5 35.5 15 36.5\" fill=\"url(#ai_mnp)\" stroke=\"#1F4F4C\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><path d=\"M54.8 35.5 C54 31.5 50.5 30 48.2 32 C46.8 33.2 47.5 35.5 49 36.5\" fill=\"url(#ai_mnp)\" stroke=\"#1F4F4C\" stroke-width=\"1.5\" stroke-linejoin=\"round\"/><g transform=\"translate(14 15)\"><path d=\"M0 -3.2c.4 2 1.1 2.8 3.2 3.2-2.1.4-2.8 1.1-3.2 3.2-.4-2.1-1.1-2.8-3.2-3.2 2.1-.4 2.8-1.2 3.2-3.2z\" fill=\"#C9A24F\"/></g><g transform=\"translate(50 13)\"><path d=\"M0 -2.6c.3 1.7.9 2.3 2.6 2.6-1.7.3-2.3.9-2.6 2.6-.3-1.7-.9-2.3-2.6-2.6 1.7-.3 2.3-.9 2.6-2.6z\" fill=\"#C9A24F\"/></g></svg>", "business-impact": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><defs><radialGradient id=\"ai_bz\" cx=\"36%\" cy=\"30%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#FFF3E0\"/><stop offset=\"1\" stop-color=\"#F2DCCB\"/></radialGradient><linearGradient id=\"ai_bzg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF3C4\"/><stop offset=\".5\" stop-color=\"#EBCB78\"/><stop offset=\"1\" stop-color=\"#C2913A\"/></linearGradient><linearGradient id=\"ai_bzp\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FAD9C8\"/><stop offset=\"1\" stop-color=\"#EEB49A\"/></linearGradient><radialGradient id=\"ai_bzh\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#FFF8DC\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#F0D58A\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"32\" cy=\"32\" r=\"31\" fill=\"url(#ai_bz)\"/><circle cx=\"32\" cy=\"32\" r=\"28.5\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".55\" stroke-width=\"1\"/><circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".22\" stroke-width=\".6\"/><circle cx=\"33\" cy=\"27\" r=\"16\" fill=\"url(#ai_bzh)\"/><g stroke=\"#C9A24F\" stroke-width=\"1.8\" stroke-linecap=\"round\"><path d=\"M33 12 L33 8\"/><path d=\"M22 16.5 L19.3 13.8\"/><path d=\"M44 16.5 L46.7 13.8\"/><path d=\"M17.5 27 L13.5 27\"/><path d=\"M48.5 27 L52.5 27\"/></g><path d=\"M22 32 A11 11 0 0 1 44 32 Z\" fill=\"url(#ai_bzg)\" stroke=\"#1F4F4C\" stroke-width=\"1.8\" stroke-linejoin=\"round\"/><path d=\"M9 33 C17 30 25 36 33 33 C41 30 49 36 56 33\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><path d=\"M20 57 C24 50 41 51.5 36.5 44.5 C33.5 40 40 38 45 35.5 L53 35.5 C46.5 38.5 42 41 44.5 45 C49.5 52.5 32 53 29 57 Z\" fill=\"url(#ai_bzp)\" stroke=\"#1F4F4C\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/><g transform=\"translate(12 14) scale(0.7)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#E7A88E\"/></g><g transform=\"translate(52 17) scale(0.6)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#C9A24F\"/></g></svg>", "energy-frequency": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><defs><radialGradient id=\"ai_en\" cx=\"36%\" cy=\"30%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#F1FAF7\"/><stop offset=\"1\" stop-color=\"#C6E3DA\"/></radialGradient><linearGradient id=\"ai_eng\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF3C4\"/><stop offset=\".5\" stop-color=\"#EBCB78\"/><stop offset=\"1\" stop-color=\"#C2913A\"/></linearGradient><linearGradient id=\"ai_enp\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FAD9C8\"/><stop offset=\"1\" stop-color=\"#EEB49A\"/></linearGradient><radialGradient id=\"ai_enh\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#FFF8DC\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#F0D58A\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"32\" cy=\"32\" r=\"31\" fill=\"url(#ai_en)\"/><circle cx=\"32\" cy=\"32\" r=\"28.5\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".55\" stroke-width=\"1\"/><circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".22\" stroke-width=\".6\"/><circle cx=\"32\" cy=\"32\" r=\"22\" fill=\"url(#ai_enh)\" opacity=\".7\"/><g fill=\"none\" stroke-linecap=\"round\"><circle cx=\"32\" cy=\"32\" r=\"15\" stroke=\"#1F4F4C\" stroke-width=\"1.5\" stroke-dasharray=\"17 6.5\" opacity=\".8\"/><circle cx=\"32\" cy=\"32\" r=\"20.5\" stroke=\"#C9A24F\" stroke-width=\"1.7\" stroke-dasharray=\"24 8\"/><circle cx=\"32\" cy=\"32\" r=\"25\" stroke=\"#7FB3A6\" stroke-width=\"1.3\" stroke-dasharray=\"10 6\" opacity=\".8\"/></g><circle cx=\"32\" cy=\"32\" r=\"10\" fill=\"url(#ai_eng)\" stroke=\"#1F4F4C\" stroke-width=\"1.8\"/><circle cx=\"32\" cy=\"32\" r=\"5.2\" fill=\"#FFF6D8\" stroke=\"#1F4F4C\" stroke-width=\"1\"/><circle cx=\"29.8\" cy=\"29.8\" r=\"1.7\" fill=\"#FFFFFF\"/></svg>", "other": "<svg viewBox=\"0 0 64 64\" aria-hidden=\"true\"><defs><radialGradient id=\"ai_ot\" cx=\"36%\" cy=\"30%\" r=\"75%\"><stop offset=\"0\" stop-color=\"#FFF7E8\"/><stop offset=\"1\" stop-color=\"#EFE2C6\"/></radialGradient><linearGradient id=\"ai_otg\" x1=\"0\" y1=\"0\" x2=\"1\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FFF3C4\"/><stop offset=\".5\" stop-color=\"#EBCB78\"/><stop offset=\"1\" stop-color=\"#C2913A\"/></linearGradient><linearGradient id=\"ai_otp\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" stop-color=\"#FAD9C8\"/><stop offset=\"1\" stop-color=\"#EEB49A\"/></linearGradient><radialGradient id=\"ai_oth\" cx=\"50%\" cy=\"50%\" r=\"50%\"><stop offset=\"0\" stop-color=\"#FFF8DC\" stop-opacity=\".95\"/><stop offset=\"1\" stop-color=\"#F0D58A\" stop-opacity=\"0\"/></radialGradient></defs><circle cx=\"32\" cy=\"32\" r=\"31\" fill=\"url(#ai_ot)\"/><circle cx=\"32\" cy=\"32\" r=\"28.5\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".55\" stroke-width=\"1\"/><circle cx=\"32\" cy=\"32\" r=\"26\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".22\" stroke-width=\".6\"/><circle cx=\"32\" cy=\"35\" r=\"18\" fill=\"url(#ai_oth)\" opacity=\".6\"/><g stroke=\"#1F4F4C\" stroke-width=\"1.7\" stroke-linejoin=\"round\"><path d=\"M30.5 34 C23 19 9 16.5 8 25 C7 32.5 19 38.5 30.5 37 Z\" fill=\"url(#ai_otg)\"/><path d=\"M33.5 34 C41 19 55 16.5 56 25 C57 32.5 45 38.5 33.5 37 Z\" fill=\"url(#ai_otg)\"/><path d=\"M30.5 38 C20.5 39 12.5 44 14.5 50.5 C16.5 56.5 26 52 30.5 42.5 Z\" fill=\"url(#ai_otp)\"/><path d=\"M33.5 38 C43.5 39 51.5 44 49.5 50.5 C47.5 56.5 38 52 33.5 42.5 Z\" fill=\"url(#ai_otp)\"/></g><circle cx=\"18\" cy=\"27\" r=\"2.2\" fill=\"#FFF8DC\" opacity=\".85\"/><circle cx=\"46\" cy=\"27\" r=\"2.2\" fill=\"#FFF8DC\" opacity=\".85\"/><path d=\"M32 25 C34 30 34 42 32 50 C30 42 30 30 32 25 Z\" fill=\"#1F4F4C\"/><path d=\"M31.3 26 C29.8 21.5 27.5 19 25 17.5 M32.7 26 C34.2 21.5 36.5 19 39 17.5\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1.2\" stroke-linecap=\"round\"/><circle cx=\"25\" cy=\"17.3\" r=\"1\" fill=\"#C9A24F\"/><circle cx=\"39\" cy=\"17.3\" r=\"1\" fill=\"#C9A24F\"/><g transform=\"translate(53 12) scale(1.1)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#C9A24F\"/></g><g transform=\"translate(11 13) scale(0.65)\"><path d=\"M0 -4.5c.55 2.9 1.6 3.95 4.5 4.5-2.9.55-3.95 1.6-4.5 4.5-.55-2.9-1.6-3.95-4.5-4.5 2.9-.55 3.95-1.6 4.5-4.5z\" fill=\"#C9A24F\"/></g></svg>"};
    var KY_FIGURE = { female: "<svg viewBox=\"0 0 120 120\"><defs><radialGradient id=\"kyfg\" cx=\"50%\" cy=\"40%\" r=\"60%\"><stop offset=\"0\" stop-color=\"#FFF6DC\"/><stop offset=\"1\" stop-color=\"#EFD79A\" stop-opacity=\".55\"/></radialGradient></defs><circle cx=\"60\" cy=\"58\" r=\"50\" fill=\"url(#kyfg)\"/><circle cx=\"60\" cy=\"58\" r=\"50\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".45\" stroke-width=\"1\"/><path class=\"kyf-hair-back\" d=\"M36 62 C32 34 44 20 60 20 C76 20 88 34 84 62 C86 78 90 90 94 98 L26 98 C30 90 34 78 36 62 Z\" fill=\"#D8B76A\" fill-opacity=\".55\"/><path class=\"kyf-body\" d=\"M30 108 C32 90 44 82 60 82 C76 82 88 90 90 108\" fill=\"#FFFFFF\" fill-opacity=\".55\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 70 L53 84 C56 87 64 87 67 84 L67 70\" fill=\"#F7E7C4\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M44 50 C44 36 51 30 60 30 C69 30 76 36 76 50 C76 64 69 74 60 74 C51 74 44 64 44 50 Z\" fill=\"#FBEFCF\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M40 56 C38 34 48 24 60 24 C72 24 82 34 80 56 C78 46 74 38 66 36 C60 42 50 42 44 40 C41 44 40 50 40 56 Z\" fill=\"#C9A24F\" fill-opacity=\".8\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M42 58 C40 70 42 82 40 92 M78 58 C80 70 78 82 80 92\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linecap=\"round\"/><path d=\"M51 52 Q54 49.5 57 52 M63 52 Q66 49.5 69 52\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M55 62 Q60 66 65 62\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><circle cx=\"49\" cy=\"58\" r=\"2.6\" fill=\"#E7A88E\" fill-opacity=\".45\"/><circle cx=\"71\" cy=\"58\" r=\"2.6\" fill=\"#E7A88E\" fill-opacity=\".45\"/><path d=\"M44 96 Q60 102 76 96\" fill=\"none\" stroke=\"#C9A24F\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>", male: "<svg viewBox=\"0 0 120 120\"><defs><radialGradient id=\"kymg\" cx=\"50%\" cy=\"40%\" r=\"60%\"><stop offset=\"0\" stop-color=\"#EAF5F1\"/><stop offset=\"1\" stop-color=\"#BFDCD4\" stop-opacity=\".6\"/></radialGradient></defs><circle cx=\"60\" cy=\"58\" r=\"50\" fill=\"url(#kymg)\"/><circle cx=\"60\" cy=\"58\" r=\"50\" fill=\"none\" stroke=\"#C9A24F\" stroke-opacity=\".45\" stroke-width=\"1\"/><path d=\"M28 108 C30 90 42 82 60 82 C78 82 90 90 92 108\" fill=\"#FFFFFF\" fill-opacity=\".55\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><path d=\"M53 70 L53 84 C56 87 64 87 67 84 L67 70\" fill=\"#F7E7C4\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M43 50 C43 36 50 30 60 30 C70 30 77 36 77 50 C77 64 70 75 60 75 C50 75 43 64 43 50 Z\" fill=\"#FBEFCF\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M42 48 C40 30 50 23 60 23 C71 23 80 30 78 48 C74 40 68 37 60 38 C52 37 46 40 42 48 Z\" fill=\"#2F625E\" fill-opacity=\".85\" stroke=\"#1F4F4C\" stroke-width=\"2\" stroke-linejoin=\"round\"/><path d=\"M51 52 L57 52 M63 52 L69 52\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M55 63 Q60 66.5 65 63\" fill=\"none\" stroke=\"#1F4F4C\" stroke-width=\"1.8\" stroke-linecap=\"round\"/><path d=\"M46 96 Q60 101 74 96\" fill=\"none\" stroke=\"#C9A24F\" stroke-width=\"1.6\" stroke-linecap=\"round\"/></svg>" };
    function cineW() {
      var name = mockName();
      var wb = (state.profile && state.profile.wellbeing) || (state.answers.ky_wellbeing && state.answers.ky_wellbeing.sel) || "";
      // Years line for every year range (new 1–5 / 5–10 / 10–15 / 15–20, and old saved 1–3 / more than 3).
      // First-step line for "Just getting started" and the old saved "Less than a year".
      var body = (wb && ["starting", "under_year"].indexOf(wb) < 0)
        ? "You’ve been showing up for yourself for years. Now you get to do it with support."
        : "You’ve taken the first step. From here, you don’t have to do this alone.";
      var inner = '<div class="cw-orbwrap" aria-hidden="true">' +

        '<div class="cw-halo"></div><div class="cw-ring"></div><div class="cw-orb"><div class="cw-core cine-loop"></div></div>' +
        '<span class="cw-bfly"><span class="cw-bfly-in"><svg viewBox="0 0 120 100" aria-hidden="true">' +
        '<defs><linearGradient id="cwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFFBEA"/><stop offset=".45" stop-color="#F6DC93"/><stop offset="1" stop-color="#C9973F"/></linearGradient></defs>' +
        '<g class="cw-wing-l"><path class="cw-wing-up" d="M58 54 C46 22 20 4 8 12 C-2 19 6 44 30 54 C40 58 50 59 58 57 Z"/><path class="cw-wing-lo" d="M58 57 C40 56 14 60 14 78 C16 94 38 96 52 78 C56 72 58 65 58 58 Z"/></g>' +
        '<g class="cw-wing-r"><path class="cw-wing-up" d="M62 54 C74 22 100 4 112 12 C122 19 114 44 90 54 C80 58 70 59 62 57 Z"/><path class="cw-wing-lo" d="M62 57 C80 56 106 60 106 78 C104 94 82 96 68 78 C64 72 62 65 62 58 Z"/></g>' +
        '<path class="cw-body" d="M60 30 C63 38 64 60 60 82 C56 60 57 38 60 30 Z"/>' +
        '<path class="cw-ant" d="M59 32 C56 22 50 16 44 14 M61 32 C64 22 70 16 76 14"/>' +
        '<g class="cw-spots"><circle cx="24" cy="26" r="3.2"/><circle cx="96" cy="26" r="3.2"/><circle cx="34" cy="80" r="2.4"/><circle cx="86" cy="80" r="2.4"/></g></svg></span></span>' +
        '<span class="cw-landglow"></span></div>' +
        '<h1 class="cine-title cw-t" data-autofocus tabindex="-1">' + esc(name) + ", we’re so glad you’re here.</h1>" +
        '<p class="cine-body cw-b">' + esc(body) + "</p>" +
        '<div class="cw-peach"><p>You’re joining hundreds of people around the world creating their own Revolution.</p></div>';
      var html = cineShell("w", inner, "I’m Ready");
      return html.replace('<p class="cine-hint" aria-hidden="true">Tap anywhere to skip</p>', '<p class="cine-hint" aria-hidden="true">Tap anywhere to skip</p><p class="cw-done">✓ Getting to Know You complete</p>');
    }
    function renderCine(n) { if (state && state.answers) categoryOf(state);
      if (n === 2 && !previewMode && state && isMindBodyPath(state)) { state.phase = "q"; state.q = "s3_a"; return renderQuestion(); }
      if (!previewMode) { state.phase = "cine"; state.cine = n; save(); }
      var html = n === "w" ? cineW() : n === 1 ? cine1() : n === 2 ? cine2() : n === 3 ? cine3() : cine4();
      paint(html, "cine");
      var el = flowEl.querySelector(".cine");
      if (RM && el) el.classList.add("cine-done");
    }
    function cineGo(n, btn) {
      if (n === 4) {
        var el = flowEl.querySelector(".cine"), go = function () { if (!previewMode) { state.phase = "moment"; } renderMoment(); };
        if (RM || !el) return go();
        var sw = doc.createElement("div"); sw.className = "cine-sweep"; sw.setAttribute("aria-hidden", "true");
        el.appendChild(sw); el.classList.add("cine-leaving");
        setTimeout(go, 1050); return;
      }
      if (previewMode) { if (n === 0) return goToUpgradePreview(); return renderCine(n === "w" ? 1 : n + 1); }
      if (state.cineNext) state.q = state.cineNext;
      state.phase = "q"; track("stage_start", { stage: stageOf(state.q) }); save(); renderQuestion();
    }
    function exampleState() {
      var s = freshState();
      s.phase = "q"; s.welcomeSeen = true; s.startedAt = new Date().toISOString();
      s.answers = {
        s1_area: { sel: ["mind-body"], primary: "mind-body" },
        mb_struggle: { sel: ["rest", "overwhelm"] },
        mb_more: { sel: ["rest_noguilt", "wake_rested"] },
        mb_why: { sel: ["tired_of"] }, mb_when: { sel: ["time_alone"] }, mb_respond: { sel: ["push"] }, mb_hard: { sel: ["trust_slow"] },
        s2_baseline: { sliders: { ind_rest_guilt: 3, ind_switch: 4, ind_calm_busy: 2 } },
        s3_a: { sliders: { u_body: 4, u_mind: 3, u_emotions: 5 } },
        mb_patterns: { pat: { push: "yes", cant_switch: "yes", brace: "no" } }, mb_zoom: { sel: ["z_money", "z_energy"] },
      };
      s.stagesDone = [1, 2, 3, 4]; s.q = "mb_zoom";
      return s;
    }
    function previewCine(n) {
      show(); mode = "preview"; previewMode = true;
      var real = state && state.answers && state.answers.mb_struggle && isMindBodyPath(state);
      previewExample = !real;
      state = real ? JSON.parse(JSON.stringify(state)) : exampleState();
      state.draft = null;
      renderCine(n === "w" ? "w" : Math.max(1, Math.min(4, Number(n) || 1)));
    }
    function renderTransition(stage) {
      track("transition", { stage: stage });
      // Old orb transitions removed (Dec 9 2026). Cinematic breaks are placed by cineAfter(); any other stage boundary goes straight on.
      var nx = state.q && stageOf(state.q) > stage ? state.q : null;
      if (nx) { state.phase = "q"; save(); return renderQuestion(); }
      state.phase = "moment"; return renderMoment();
      if (stage === 1 && isMindBodyPath(state)) {
        var m = mbRevealCopy();
        state.phase = "transition"; state.transitionFor = 1; save();
        paint('<div class="mr-trans mr-mb-reveal"><div class="mr-trans-bg" aria-hidden="true"></div>' + orb(0.45, "mr-orb-lg mr-closing") +
          '<h1 class="mr-h1 mr-center mr-gold-title mr-fade" data-autofocus tabindex="-1">' + esc(m.title) + '</h1>' +
          '<p class="mr-body mr-center mr-fade2">' + esc(m.told) + '</p><p class="mr-body mr-center mr-fade2">' + esc(m.together) + '</p>' +
          '<div class="mr-rule mr-fade2" aria-hidden="true"></div><p class="mr-goldline mr-center mr-fade2">' + esc(m.gold) + '</p></div>' +
          '<div class="mr-actions"><button type="button" class="mr-btn mr-fade2" data-act="after-transition">' + esc(m.button) + "</button></div>", "transition");
        return;
      }
      var t = C.COPY.transitions[stage];
      var nextLv = levelFor();
      var nDone = ((state && state.stagesDone) || []).length;
      var prevLv = nDone <= 1 ? 0.1 : [0.1, 0.3, 0.55, 0.8, 1][Math.min(4, nDone - 1)];
      paint(topbar(false) + '<div class="mr-trans"><div class="mr-trans-bg" aria-hidden="true"></div>' + orb(RM ? nextLv : prevLv, "mr-orb-lg mr-closing") + '<h1 class="mr-h1 mr-center mr-fade" data-autofocus tabindex="-1">' + esc(t.title) + '</h1><p class="mr-body mr-center mr-fade2">' + esc(t.body) + '</p></div><div class="mr-actions"><button type="button" class="mr-btn mr-fade2" data-act="after-transition">' + esc(C.COPY.next) + "</button></div>", "transition");
      if (RM) { flowEl.classList.add("mr-seal"); return; }
      var wrap = flowEl.querySelector(".mr-orbwrap");
      var fg = flowEl.querySelector(".mr-meter-fg");
      var circ = 2 * Math.PI * 70;
      if (fg) { fg.style.strokeDasharray = circ.toFixed(1); fg.style.strokeDashoffset = (circ * (1 - prevLv)).toFixed(1); fg.style.transition = "none"; }
      if (wrap) wrap.style.setProperty("--lit", prevLv.toFixed(2));
      win.requestAnimationFrame(function () {
        win.requestAnimationFrame(function () {
          if (!flowEl || (flowEl.className || "").indexOf("mr-screen-transition") < 0) return;
          if (fg) { fg.style.transition = "stroke-dashoffset 2.2s ease"; fg.style.strokeDashoffset = "0"; }
          if (wrap) { wrap.style.transition = "opacity 2.2s ease"; wrap.style.setProperty("--lit", nextLv.toFixed(2)); }
        });
      });
      win.setTimeout(function () {
        if (!flowEl || (flowEl.className || "").indexOf("mr-screen-transition") < 0) return;
        flowEl.classList.add("mr-seal");
        if (wrap) wrap.classList.add("mr-sealed");
      }, 2200);
    }

    // ---------- Golden Light Reveal, confidence, reveal
    function startSynthesis() {
      var d = buildDraft(state, null, C), a = state.answers;
      var summary = { category: d.category, goalWords: (a.s1_change && a.s1_change.text) || "", changePicked: d.goal, insteadWords: (a.s1_instead && a.s1_instead.text) || "", howTheyKnow: d.outcome, patterns: d.patterns, themes: d.themes };
      synthP = api({ action: "synthesize", summary: summary }).then(function (r) { aiDraft = r.draft || null; }).catch(function () { aiDraft = null; });
    }
    function renderLight() {
      track("light_reveal");
      var parts = "";
      if (!RM) for (var i = 0; i < 36; i++) { var ang = (i / 36) * 360 + (i % 3) * 7, dist = 90 + (i * 37 % 90), sz = 3 + (i % 4); parts += '<i style="--a:' + ang + "deg;--d:" + dist + "px;--s:" + sz + "px;--t:" + (0.9 + (i % 5) * 0.12).toFixed(2) + 's"></i>'; }
      var t = C.COPY.transitions[4];
      paint('<div class="mr-light">' + orb(1, "mr-orb-lg mr-burst") + '<div class="mr-particles" aria-hidden="true">' + parts + '</div></div><h1 class="mr-h1 mr-center mr-fade3" data-autofocus tabindex="-1">' + esc(t.title) + '</h1><div class="mr-actions"><button type="button" class="mr-btn mr-fade3" data-act="to-confidence">' + esc(C.COPY.next) + "</button></div>", "light");
    }
    function draft() { if (state && state.answers) categoryOf(state);
      if (!state.draft) state.draft = buildDraft(state, aiDraft, C);
      return state.draft;
    }
    function graph(b, dateLabel) {
      var start = b == null ? 0 : b, unknown = b == null;
      var y = function (p) { return 150 - (p / 100) * 118; }, sx = 28, ex = 292, sy = y(start), ey = y(100);
      var path = "M" + sx + "," + sy.toFixed(1) + " C" + (sx + 110) + "," + (sy + 4).toFixed(1) + " " + (ex - 120) + "," + ey.toFixed(1) + " " + ex + "," + ey.toFixed(1);
      var today = unknown ? "Today" : ("Today · " + b + "%");
      return '<svg class="mr-graph" viewBox="0 0 320 196" role="img" aria-label="An illustration of a possible path to 100% by ' + esc(dateLabel) + '">' +
        '<defs><linearGradient id="mrfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0D58A" stop-opacity=".22"/><stop offset="1" stop-color="#F0D58A" stop-opacity="0"/></linearGradient></defs>' +
        '<line x1="' + sx + '" y1="158" x2="' + ex + '" y2="158" class="mr-axis"/>' +
        '<path d="' + path + " L" + ex + ",158 L" + sx + ',158 Z" fill="url(#mrfill)" class="mr-area"/>' +
        '<path d="' + path + '" class="mr-path"/>' +
        '<circle cx="' + sx + '" cy="' + sy.toFixed(1) + '" r="5" class="mr-dot-start"/><circle cx="' + ex + '" cy="' + ey.toFixed(1) + '" r="6" class="mr-dot-end"/>' +
        '<text x="' + sx + '" y="178" class="mr-gt">' + today + '</text><text x="' + ex + '" y="178" text-anchor="end" class="mr-gt">' + esc(dateLabel) + '</text>' +
        '<text x="' + ex + '" y="' + (ey - 12).toFixed(1) + '" text-anchor="end" class="mr-gt mr-gold">100%</text></svg>';
    }
    function renderConfidence() {
      state.phase = "confidence"; save(); track("confidence_view");
      var d = draft(), date = state.customDate ? state.targetDate : suggestedDate(state, C), cf = C.COPY.confidence;
      paint(topbar(false) + '<div class="mr-conf"><h1 class="mr-h1 mr-center" data-autofocus tabindex="-1">' + esc(cf.title) + '</h1><p class="mr-body mr-center">' + esc(cf.body).replace("{date}", '<b class="mr-gold">' + esc(fmtDate(date)) + "</b>") + "</p>" +
        graph(d.baseline, fmtDate(date)) + '<p class="mr-small mr-center">' + esc(cf.caption) + '</p></div><div class="mr-actions"><button type="button" class="mr-btn" data-act="to-reveal">' + esc(cf.go) + "</button></div>", "confidence");
    }
    function revRow(key, label, valueHtml, editHtml, editing) {
      return '<div class="mr-rv" data-row="' + key + '"><p class="mr-rv-l">' + esc(label) + "</p>" + (editing ? editHtml : '<button type="button" class="mr-rv-v" data-act="edit" data-key="' + key + '">' + valueHtml + "</button>") + "</div>";
    }
    function playFireworks() {
      if (RM || (state && state.fwPlayed) || !flowEl) return;
      state.fwPlayed = true;
      var old = flowEl.querySelector("canvas.mr-fw"); if (old && old.parentNode) old.parentNode.removeChild(old);
      var cv = doc.createElement("canvas");
      cv.className = "mr-fw";
      cv.setAttribute("aria-hidden", "true");
      flowEl.appendChild(cv);
      var ctx = cv.getContext("2d"), parts = [], dpr = win.devicePixelRatio || 1;
      function resize() {
        var r = flowEl.getBoundingClientRect();
        cv.width = Math.max(1, Math.floor(r.width * dpr));
        cv.height = Math.max(1, Math.floor(r.height * dpr));
      }
      resize();
      var COLORS = ["#F0D58A", "#E8C873", "#FFF4D0", "#3FD6C8", "#7FE8DE", "#FF8BA0", "#FFC46B", "#9BB6FF", "#D4A8FF"];
      function burst(x, y) {
        var n = 24 + Math.floor(Math.random() * 8), i;
        for (i = 0; i < n; i++) {
          var a = (Math.PI * 2 * i) / n + Math.random() * 0.25, sp = (1.6 + Math.random() * 3.4) * dpr;
          parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 0.8 * dpr, life: 1, decay: 0.011 + Math.random() * 0.01, r: (1.3 + Math.random() * 2.1) * dpr, c: COLORS[Math.floor(Math.random() * COLORS.length)] });
        }
        for (i = 0; i < 8; i++) {
          var a2 = Math.random() * Math.PI * 2, sp2 = (0.4 + Math.random() * 1.1) * dpr;
          parts.push({ x: x, y: y, vx: Math.cos(a2) * sp2, vy: Math.sin(a2) * sp2 - 0.5 * dpr, life: 1, decay: 0.007, r: 0.9 * dpr, c: COLORS[i % COLORS.length] });
        }
      }
      var t0 = (win.performance && performance.now()) || Date.now();
      var plan = [{ at: 30, x: 0.50, y: 0.20 }, { at: 260, x: 0.20, y: 0.15 }, { at: 500, x: 0.80, y: 0.18 }, { at: 780, x: 0.36, y: 0.26 }, { at: 1080, x: 0.66, y: 0.13 }];
      var fired = {};
      function tick(now) {
        if (!cv.parentNode || (flowEl.className || "").indexOf("mr-screen-reveal") < 0) { if (cv.parentNode) cv.parentNode.removeChild(cv); return; }
        var elapsed = now - t0, w = cv.width, h = cv.height, i;
        ctx.clearRect(0, 0, w, h);
        plan.forEach(function (b, n) { if (!fired[n] && elapsed >= b.at) { fired[n] = 1; burst(b.x * w, b.y * h); } });
        for (i = parts.length - 1; i >= 0; i--) {
          var p = parts[i];
          p.vy += 0.045 * dpr; p.x += p.vx; p.y += p.vy; p.life -= p.decay;
          if (p.life <= 0) { parts.splice(i, 1); continue; }
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.c;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.globalAlpha = 1;
        if (elapsed < 2600 || parts.length) win.requestAnimationFrame(tick);
        else if (cv.parentNode) cv.parentNode.removeChild(cv);
      }
      win.requestAnimationFrame(tick);
    }
    // Dec 9 2026 (v i): "Begin My Revolution" on the reveal moment goes straight into the app layout (home.html),
    // skipping the detailed result page. The personalized results are saved for home.html to show.
    function momentTogether(cat) {
      var TOGETHER = {
        "spiritual-gifts": "Together, we’ll work toward a more trusting, intuitive and connected you.",
        "money-receiving": "Together, we’ll work toward a more open, worthy and abundant you.",
        "business-impact": "Together, we’ll work toward a more visible, aligned and impactful you.",
        "energy-frequency": "Together, we’ll work toward a more steady, protected and energized you."
      };
      return TOGETHER[cat] || "Together, we’ll work toward a more rested, energized and restored you.";
    }
    function areaLabel(cat) { var m = (C.CATEGORIES || []).filter(function (x) { return x.id === cat; })[0]; return m ? m.name : ""; }
    // Hidden subcategory result (Dec 9 2026): one result per selected path, from the approved taxonomy.
    function computeTaxonomy() {
      var TX = win.RH_TAXONOMY; if (!TX || !TX.compute) return null;
      try {
        var prim = categoryOf(state) || "mind-body";
        var paths = areaCats(state).slice(); if (paths.indexOf(prim) < 0) paths.unshift(prim);
        var res = TX.compute({ paths: paths, primary: prim, answers: state.answers || {}, C: C });
        // Mind & Body (Dec 10 2026) and Spiritual Gifts (Dec 11 2026 h): the full engine scoring replaces the older chip map for that path.
        var epath = hasEngine(prim) ? prim : "mind-body", elabel = (MBX() && MBX().categoryName ? MBX().categoryName : "Mind & Body") + " scoring";
        if (MBX() && paths.indexOf(epath) >= 0) {
          var mb = MBX().result(state.answers || {}), S0 = MBX().SUBS[mb.primary];
          res.mb = mb;
          res.paths = res.paths.map(function (p) {
            if (p.path !== epath) return p;
            return Object.assign({}, p, { source: elabel, subcategory: mb.primary, subcategoryName: mb.primaryName, revealTitle: mb.title,
              scores: mb.scores, checkIn: mb.checkIn, activations: mb.activations, microTag: mb.evidence[0] ? { question: mb.evidence[0].question, chip: mb.evidence[0].key, text: mb.evidence[0].answer } : null,
              chips: mb.evidence.map(function (e) { return { question: e.question, chip: e.key, text: e.answer, via: e.kind, points: [e.key + " +" + e.points] }; }) });
          });
          if (prim === epath) res.primary_subcategory = mb.primary;
          void S0;
        }
        state.taxonomy = res;
        return res;
      } catch (e) { try { console.warn("taxonomy", e); } catch (x) {} return null; }
    }
    function buildAppResults() { if (state && state.answers) categoryOf(state);
      var d = draft();
      var date = state.customDate ? state.targetDate : suggestedDate(state, C);
      var cat = categoryOf(state) || d.category || "mind-body";
      return {
        v: 1, at: new Date().toISOString(),
        category: cat, areaLabel: areaLabel(cat),
        name: d.name, together: (d.mb && d.mb.focus) || momentTogether(cat), mb: d.mb || null, universal: d.universal || null,
        reco: (function () { try { return d.mb && win.RH_RECO ? win.RH_RECO.plan(d.mb) : null; } catch (e) { return null; } })(), // System B (rf-reco.js)
        targetDate: date, targetLabel: fmtDate(date),
        baseline: d.baseline, holistic: d.holistic,
        taxonomy: computeTaxonomy(),
        goal: d.goal || "", outcome: d.outcome || "",
        indicators: (d.indicators || []).map(function (i) { return { id: i.id, label: i.label, baseline: i.baseline, raw: i.raw, low: i.low, high: i.high, unsure: !!i.unsure, checkIn: i.checkIn || "" }; }),
        patterns: (d.patterns || []).slice()
      };
    }
    function momentToApp() {
      var res = null;
      try { res = buildAppResults(); win.localStorage.setItem("mm_app_results", JSON.stringify(res)); } catch (e) {}
      // Save the same revolution as a confirmed record (as the detailed page's button used to), so the app keeps it.
      // Only for the member's own answers: an example preview (#reveal with nothing saved) must not overwrite a saved Revolution.
      if (!previewExample) {
        try {
          var d = draft();
          var rev = Object.assign({}, d, { customDate: !!state.customDate, targetDate: state.customDate ? state.targetDate : (res && res.targetDate) || "" });
          if (!(rec && rec.status === "confirmed")) {
            var today = torontoToday();
            rec = Object.assign({}, rec || {}, { status: "confirmed", entry: entryKind || "new", revolution: rev, startDate: today, targetDate: rev.targetDate || addDays(today, (C.defaultDays || 90)), customDate: !!rev.customDate, confirmedAt: new Date().toISOString() });
            win.localStorage.setItem("mr_mock_rec_" + lc(EMAIL), JSON.stringify(rec));
            // Dec 14 2026: this is where the live assessment finishes (the reveal moment's button), so the "confirm" step is tracked here.
            // confirmIt() below, the only place that tracked it, is not reached in the live flow, so no confirm was ever recorded.
            track("confirm");
          }
        } catch (e) {}
      }
      track("stage_complete", { stage: 5 });
      try { if (win.rhActivity && win.rhActivity.flush) win.rhActivity.flush(true); } catch (e) {} // send before the page changes
      var base = win.MM && win.MM.href ? win.MM.href("home.html") : "home.html";
      win.location.href = base + (base.indexOf("?") > -1 ? "&" : "?") + "from=reveal";
    }
    // Reveal moment (Dec 9 2026): a quiet, full-screen moment after T4's gold sweep, before the detailed result page.
    function renderMoment() { if (state && state.answers) categoryOf(state);
      var d = draft();
      var date = state.customDate ? state.targetDate : suggestedDate(state, C);
      state.phase = "moment"; save();
      var h = topbar(true, 5);
      var mbMoment = isMindBodyPath(state), dLabel = mbMoment ? "Your milestone" : fmtDate(date); // Mind & Body: no date, no timeframe
      var cat = categoryOf(state);
      var together = (d.mb && d.mb.focus) || momentTogether(cat);
      var star = '<div class="mr-mo-star" aria-hidden="true">' +
        '<svg viewBox="0 0 200 170">' +
          '<defs><radialGradient id="moGlow" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#FFE9B8" stop-opacity=".95"/><stop offset=".42" stop-color="#F6CFA0" stop-opacity=".55"/><stop offset=".75" stop-color="#F3DFD3" stop-opacity=".18"/><stop offset="1" stop-color="#F3DFD3" stop-opacity="0"/></radialGradient>' +
          '<filter id="moBlur" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="5"/></filter></defs>' +
          '<ellipse cx="100" cy="85" rx="72" ry="60" fill="url(#moGlow)" filter="url(#moBlur)"/>' +
          '<g class="mr-mo-orbit"><ellipse cx="100" cy="85" rx="80" ry="30" transform="rotate(-22 100 85)" fill="none" stroke="#D9B36A" stroke-width="1.1" opacity=".8"/></g>' +
          '<path class="mr-mo-spark" d="M100 36 C104 66 112 76 142 85 C112 94 104 104 100 134 C96 104 88 94 58 85 C88 76 96 66 100 36 Z" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.2" stroke-linejoin="round"/>' +
        "</svg></div>";
      var graph = '<svg class="mr-mo-graph" viewBox="0 0 320 150" role="img" aria-label="A dotted line rising from Today to ' + esc(dLabel) + '">' +
        '<defs><clipPath id="moDraw"><rect class="mr-mo-drawrect" x="0" y="0" width="320" height="150"/></clipPath>' +
        '<radialGradient id="moTarget" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#F6D48A" stop-opacity=".55"/><stop offset=".6" stop-color="#F3C9A6" stop-opacity=".28"/><stop offset="1" stop-color="#F3C9A6" stop-opacity="0"/></radialGradient></defs>' +
        '<g clip-path="url(#moDraw)"><path d="M40 112 C 95 110, 130 92, 175 74 C 215 58, 245 44, 272 36" fill="none" stroke="#2F7A74" stroke-width="2.6" stroke-linecap="round" stroke-dasharray="0.1 8"/></g>' +
        '<circle cx="40" cy="112" r="5.5" fill="#1F4F4C"/>' +
        '<circle class="mr-mo-target-glow" cx="272" cy="36" r="24" fill="url(#moTarget)"/>' +
        '<circle class="mr-mo-target" cx="272" cy="36" r="11" fill="#FFFFFF" stroke="#E0B46A" stroke-width="2.4"/>' +
        '<circle cx="272" cy="36" r="4" fill="#E0B46A"/>' +
        '<text x="40" y="136" text-anchor="middle" class="mr-mo-glabel">Today</text>' +
        '<text x="272" y="66" text-anchor="middle" class="mr-mo-glabel">' + esc(dLabel) + "</text>" +
        "</svg>";
        '<circle cx="20" cy="20" r="14"/><ellipse cx="20" cy="20" rx="6" ry="14"/><path d="M6.6 15.5h26.8M6.6 24.5h26.8"/></svg>';
      h += '<div class="mr-moment">' +
        star +
        '<p class="mr-moment-label">This is your Revolution</p>' +
        '<h1 class="mr-moment-title" data-autofocus tabindex="-1">' + esc(d.name) + "</h1>" +
        '<p class="mr-moment-line">What you want isn’t too much. It’s exactly what you deserve.</p>' +
        '<div class="mr-mo-card mr-mo-milestone">' +
          '<p class="mr-mo-cardlabel">Your first transformation milestone</p>' +
          (mbMoment ? "" : '<p class="mr-moment-date">' + esc(dLabel) + "</p>") +
          graph +
          '<p class="mr-mo-together">' + esc(together) + "</p>" +
        "</div>" +
        '<p class="mr-moment-line mr-moment-line2">With small steps and support, this is so possible. Let’s do it together.</p>' +
        '<div class="mr-moment-actions"><button type="button" class="mr-btn mr-mo-btn" data-act="moment-go">Begin My Revolution</button></div>' +
        "</div>";
      computeTaxonomy();
      if (!previewMode) save();
      paint(h, "moment");
    }
    function renderReveal(editKey) {
      var R = C.COPY.reveal, confirmed = mode === "refine", d = confirmed ? JSON.parse(JSON.stringify(rec.revolution)) : draft();
      if (confirmed && !state.refine) state.refine = d; if (confirmed) d = state.refine;
      if (!confirmed) { state.phase = "reveal"; save(); }
      if (!editKey) { track("reveal_view"); if (!confirmed) track("stage_start", { stage: 5 }); }
      var all = editKey === "all", ed = function (k) { return all || editKey === k; };
      var date = confirmed ? (d.customDate && d.targetDate ? d.targetDate : rec.targetDate) : (state.customDate ? state.targetDate : suggestedDate(state, C));
      var h = topbar(true, confirmed ? 0 : 5);
      // Dec 9 2026: the label and big title now live on the reveal moment screen before this page.
      if (ed("name")) h += '<input class="mr-input mr-name-in" data-f="name" value="' + esc(d.name) + '" aria-label="Revolution name" maxlength="60">';
      h += '<div class="mr-hero">';
      h += '<div class="mr-hero-item">' + (ed("baseline") ? '<input class="mr-input mr-num" type="number" min="0" max="100" data-f="baseline" value="' + (d.baseline == null ? "" : d.baseline) + '" aria-label="Starting point %">' : '<button type="button" class="mr-hero-n" data-act="edit" data-key="baseline">' + esc(fmtPct(d.baseline)) + "</button>") + '<span class="mr-hero-l">' + esc(R.start) + "</span></div>";
      h += '<div class="mr-hero-item"><button type="button" class="mr-hero-n mr-hero-date" data-act="date">' + esc(fmtDate(date)) + '</button><span class="mr-hero-l">' + esc(R.date) + ' <span class="mr-teal">Change</span></span></div>';
      h += "</div>";
      h += '<p class="mr-small mr-center">' + esc(R.sub) + "</p>";
      h += '<div class="mr-findings">';
      var also = (d.secondaryCategories || []).map(function (id) { return catMeta(id).name; });
      if (d.otherAreaText) also.push("“" + d.otherAreaText + "”");
      if (also.length && !editKey) h += '<p class="mr-small mr-center mr-also">Also on your journey: ' + also.map(esc).join(" · ") + "</p>";
      h += revRow("goal", "Your goal", esc(d.goal || "Add your goal"), '<textarea class="mr-input" data-f="goal" rows="2">' + esc(d.goal) + "</textarea>", ed("goal"));
      h += revRow("outcome", "When it’s changed (your 100%)", esc(d.outcome || "Add how you’ll know"), '<textarea class="mr-input" data-f="outcome" rows="3">' + esc(d.outcome) + "</textarea>", ed("outcome"));
      var indV = d.indicators.map(function (i) {
        return '<div class="mr-ind-block"><div class="mr-ind"><span>' + esc(i.label) + "</span><b>" + (i.unsure ? esc(C.COPY.notSure) : esc(fmtPct(i.baseline))) + "</b></div>" +
          (i.checkIn ? '<p class="mr-checkin"><span class="mr-checkin-l">' + esc(R.checkIn) + "</span> " + esc(i.checkIn) + "</p>" : "") + "</div>";
      }).join("");
      var indE = d.indicators.map(function (i, k) { return '<div class="mr-ind-ed"><input class="mr-input" data-ind="' + k + '" value="' + esc(i.label) + '" aria-label="Indicator ' + (k + 1) + '" maxlength="80"><input class="mr-input mr-num" type="number" min="0" max="100" data-indb="' + k + '" value="' + (i.baseline == null ? "" : i.baseline) + '" aria-label="Starting % for indicator ' + (k + 1) + '"><input class="mr-input" data-indc="' + k + '" value="' + esc(i.checkIn || "") + '" aria-label="Daily check-in for indicator ' + (k + 1) + '" maxlength="120"></div>'; }).join("");
      h += revRow("indicators", R.watch, indV, indE, ed("indicators"));
      h += revRow("patterns", "May be connected", d.patterns.length ? d.patterns.map(esc).join("<br>") : "Nothing for now", '<textarea class="mr-input" data-f="patterns" rows="3" aria-label="One per line">' + esc(d.patterns.join("\n")) + '</textarea><p class="mr-small">One per line.</p>', ed("patterns"));
      h += '<div class="mr-rv mr-rv-quiet"><p class="mr-rv-l">Life as a whole right now</p><p class="mr-rv-plain">' + esc(fmtPct(d.holistic)) + "</p></div>";
      h += "</div>";
      var editing = !!editKey;
      h += '<div class="mr-actions">' + (editing ? '<button type="button" class="mr-btn" data-act="edit-done">' + esc(R.done) + "</button>" :
        (confirmed ? '<button type="button" class="mr-btn" data-act="save-refine">Save changes</button><button type="button" class="mr-btn mr-btn-ghost" data-act="refine">' + esc(R.refine) + "</button>"
          : '<button type="button" class="mr-btn" data-act="confirm">' + esc(R.begin) + '</button><button type="button" class="mr-btn mr-btn-ghost" data-act="refine">' + esc(R.refine) + "</button>")) + "</div>";
      paint(h, "reveal");
      if (!editKey && !confirmed) playFireworks();
    }

    function readEdits() {
      var d = mode === "refine" ? state.refine : draft();
      flowEl.querySelectorAll("[data-f]").forEach(function (el) {
        var f = el.getAttribute("data-f"), v = el.value;
        if (f === "baseline") d.baseline = (v === "" || v == null) ? null : Math.max(0, Math.min(100, Math.round(Number(v))));
        else if (f === "patterns") d.patterns = v.split("\n").map(function (x) { return clean(x, 80); }).filter(Boolean).slice(0, 5);
        else if (f === "name") d.name = clean(v, 60) || d.name;
        else d[f] = clean(v, 320);
      });
      flowEl.querySelectorAll("[data-ind]").forEach(function (el) { var k = Number(el.getAttribute("data-ind")); d.indicators[k].label = clean(el.value, 60) || d.indicators[k].label; });
      flowEl.querySelectorAll("[data-indb]").forEach(function (el) { var k = Number(el.getAttribute("data-indb")); d.indicators[k].baseline = el.value === "" ? null : Math.max(0, Math.min(100, Math.round(Number(el.value)))); });
      flowEl.querySelectorAll("[data-indc]").forEach(function (el) { var k = Number(el.getAttribute("data-indc")); d.indicators[k].checkIn = clean(el.value, 120); });
      track("edit"); if (mode !== "refine") save();
    }
    function renderDate() {
      track("date_open");
      var D = C.COPY.date, today = torontoToday(), sug = addDays(today, C.defaultDays), confirmed = mode === "refine";
      var cur = confirmed ? (state.refine.customDate && state.refine.targetDate ? state.refine.targetDate : rec.targetDate) : (state.customDate ? state.targetDate : sug);
      paint(topbar(false) + '<h1 class="mr-h1 mr-center" data-autofocus tabindex="-1">' + esc(D.title) + '</h1><p class="mr-body mr-center">' + esc(D.body) + "</p>" +
        '<p class="mr-big mr-center mr-gold" data-date-label>' + esc(fmtDate(cur)) + "</p>" +
        '<input type="date" class="mr-input mr-date" data-date min="' + addDays(today, 7) + '" max="' + addDays(today, 730) + '" value="' + cur + '" aria-label="Milestone date">' +
        '<div class="mr-actions"><button type="button" class="mr-btn" data-act="date-save">' + esc(D.keep) + "</button>" +
        (confirmed ? "" : '<button type="button" class="mr-btn mr-btn-ghost" data-act="date-reset">' + esc(D.reset.replace("{date}", fmtDate(sug))) + "</button>") +
        '<button type="button" class="mr-link" data-act="date-cancel">Back</button></div>', "date");
    }


    var HOME_ACTS = {
      "mind-body": { title: "Slowing the Mind", mins: 8, img: "assets/sections/sec-mind-body.jpg" },
      "spiritual-gifts": { title: "Intuition Activation", mins: 10, img: "assets/sections/sec-gifts.jpg" },
      // Dec 11 2026 (m): live library leads from rf-activation-map.js (Expansion comes before Recalibration, so Money no longer opens on Recalibration)
      "money-receiving": { title: "More Than Enough Activation", mins: 8, img: "assets/sections/sec-money.jpg" },
      "business-impact": { title: "Confidence Activation", mins: 8, img: "assets/sections/sec-vis.jpg" },
      "energy-frequency": { title: "Grounding Activation", mins: 8, img: "assets/sections/sec-energy.jpg" }
    };
    function homeRec() { return rec && rec.status === "confirmed" && rec.revolution ? rec : null; }
    function dayOf90() {
      var start = rec && rec.startDate;
      if (!start) return 1;
      try {
        var a = start.split("-").map(Number), b = torontoToday().split("-").map(Number);
        var ms = Date.UTC(b[0], b[1] - 1, b[2]) - Date.UTC(a[0], a[1] - 1, a[2]);
        var d = Math.floor(ms / 86400000) + 1;
        return Math.max(1, Math.min(90, d));
      } catch (e) { return 1; }
    }
    function phaseOfDay(d) {
      if (d <= 21) return { n: "Awareness", line: "Days 1–21" };
      if (d <= 45) return { n: "Clearing", line: "Days 22–45" };
      if (d <= 70) return { n: "Discernment", line: "Days 46–70" };
      return { n: "Embodiment", line: "Days 71–90" };
    }
    function catMeta(id) {
      var c = (C.CATEGORIES || []).filter(function (x) { return x.id === id; })[0];
      return c || { id: id || "", name: "My Revolution", img: "", line: "" };
    }
    function checkinKey() { return "mr_home_checkin_" + (EMAIL || "anon"); }
    function todayChecked() {
      try { return win.localStorage.getItem(checkinKey()) === torontoToday(); } catch (e) { return false; }
    }
    function markChecked() {
      try { win.localStorage.setItem(checkinKey(), torontoToday()); } catch (e) {}
    }
    function enterAppHome(panel) { if (win.MM && win.MM.goHome) return win.MM.goHome("filled"); }
    function enterAppHomeOld(panel) {
      var R = homeRec(); if (!R) return;
      show();
      doc.documentElement.classList.add("mr-home");
      mode = "home";
      var r = R.revolution, cat = catMeta(r.category), act = HOME_ACTS[r.category] || HOME_ACTS["energy-frequency"];
      var day = dayOf90(), ph = phaseOfDay(day), base = r.baseline, date = R.targetDate || r.targetDate;
      var lv = base == null ? 0 : Math.max(0, Math.min(1, base / 100));
      var checked = todayChecked();
      var h = '<div class="mr-home-top"><button type="button" class="mr-link" data-act="home-previews">All previews</button><button type="button" class="mr-link" data-act="refine">Refine</button></div>';
      if (panel === "checkin") {
        h += '<p class="mr-eyebrow">Daily check-in</p><h1 class="mr-h1" data-autofocus tabindex="-1">How are these feeling today?</h1><p class="mr-small">A couple of minutes. Just for you.</p><div class="mr-home-inds">';
        (r.indicators || []).forEach(function (i, n) {
          h += '<div class="mr-home-ind"><p class="mr-home-ind-q">' + esc(i.checkIn || i.label) + '</p><input type="range" min="0" max="10" step="1" value="5" data-ci="' + n + '" aria-label="' + esc(i.checkIn || i.label) + '"></div>';
        });
        h += '</div><div class="mr-actions"><button type="button" class="mr-btn" data-act="home-checkin-save">Save today’s check-in</button><button type="button" class="mr-link" data-act="home-back">Back</button></div>';
        paint(h, "home-ci");
        return;
      }
      if (panel === "activation") {
        h += '<p class="mr-eyebrow">Today’s activation</p>';
        if (act.img) h += '<div class="mr-home-act-photo" style="background-image:url(\'' + esc(act.img) + '\')"></div>';
        h += '<h1 class="mr-h1" data-autofocus tabindex="-1">' + esc(act.title) + '</h1><p class="mr-small">' + (act.mins ? act.mins + " minutes · " : "") + esc(cat.name) + "</p>";
        h += '<p class="mr-body">This is a preview of the activation that supports this week. In the live app, you’d play it here.</p>';
        h += '<div class="mr-actions"><button type="button" class="mr-btn" data-act="home-back">Back to My Revolution</button></div>';
        paint(h, "home-act");
        return;
      }
      h += '<p class="mr-eyebrow">My Revolution</p>';
      h += '<p class="mr-home-cat">' + esc(cat.name) + "</p>";
      h += '<h1 class="mr-name-hero mr-center">' + esc(r.name) + "</h1>";
      if (r.goal) h += '<p class="mr-body mr-center mr-home-goal">' + esc(r.goal) + "</p>";
      h += '<div class="mr-home-meter">' + orb(lv, "mr-orb-lg mr-home-pulse") + '<p class="mr-home-pct">' + esc(fmtPct(base)) + "</p></div>";
      h += '<p class="mr-hero-l mr-center">Your starting point</p>';
      h += '<p class="mr-home-day">Day ' + day + (hasEngine(r.category) ? "" : " of 90") + " · " + esc(ph.n) + "</p>";
      if (date) h += '<p class="mr-home-date">Milestone ' + esc(fmtDate(date)) + "</p>";
      h += '<div class="mr-home-inds">';
      (r.indicators || []).forEach(function (i) {
        h += '<div class="mr-home-ind"><div class="mr-home-ind-t"><span>' + esc(i.label) + "</span><b>" + (i.unsure ? "—" : esc(fmtPct(i.baseline))) + "</b></div>";
        if (i.checkIn) h += '<p class="mr-checkin"><span class="mr-checkin-l">Daily check-in</span> ' + esc(i.checkIn) + "</p>";
        h += "</div>";
      });
      h += "</div>";
      h += '<button type="button" class="mr-home-tile" data-act="home-checkin"><span class="mr-home-tile-t"><b>Daily Check-In</b><small>' + (checked ? "Update today’s answers" : "2 minutes · How these are feeling today") + '</small></span><span class="mr-home-chev">→</span></button>';
      h += '<button type="button" class="mr-home-tile mr-home-act" data-act="home-activation">';
      if (act.img) h += '<span class="mr-opt-th" style="background-image:url(\'' + esc(act.img) + '\')"></span>';
      h += '<span class="mr-home-tile-t"><b>My Activation</b><small>' + esc(act.title) + (act.mins ? ' · ' + act.mins + ' min' : '') + '</small></span><span class="mr-home-chev">→</span></button>';
      h += '<div class="mr-home-prog"><p class="mr-dash-l">' + (hasEngine(r.category) ? "Your journey" : "Your 90 days") + '</p><div class="mr-prog" role="img" aria-label="Day ' + day + ' of 90"><div class="mr-prog-bar"><span style="width:' + (day / 90 * 100).toFixed(1) + '%"></span></div><div class="mr-prog-l"><span>Day ' + day + '</span><span>90</span></div></div>';
      if (R.startDate) h += '<p class="mr-small">Began ' + esc(fmtDate(R.startDate)) + (date ? " · Milestone " + esc(fmtDate(date)) : "") + "</p>";
      h += "</div>";
      if (r.outcome) h += '<p class="mr-dash-l">Your 100%</p><p class="mr-home-note">' + esc(r.outcome) + "</p>";
      paint(h, "home");
      track("dashboard_view");
    }
    function afterConfirm() {
      goRev();
      var wait = RM ? 0 : 250;
      setTimeout(function () {
        if (flowEl) flowEl.classList.add("mr-leave");
        setTimeout(function () {
          // Onboarding: show "Add the app to your Home Screen" once, after the assessment is confirmed and before the homepage.
          var added = false, standalone = false;
          try { added = !!(JSON.parse(win.localStorage.getItem("mm_addphone") || "null") || {}).added; } catch (e) {}
          try { standalone = (win.matchMedia && win.matchMedia("(display-mode: standalone)").matches) || win.navigator.standalone === true; } catch (e) {}
          if (!added && !standalone && win.MM) { win.location.href = win.MM.href("add-to-phone.html"); return; }
          enterAppHome();
        }, RM ? 0 : 420);
      }, wait);
    }

    function confirmIt() {
      if (busy) return; busy = true;
      var btn = flowEl.querySelector('[data-act="confirm"]'); if (btn) { btn.disabled = true; btn.textContent = "Beginning…"; }
      var d = draft(), rev = Object.assign({}, d, { customDate: !!state.customDate, targetDate: state.customDate ? state.targetDate : "" });
      api({ action: "confirm", revolution: rev, entry: entryKind }).then(function (r) {
        busy = false; rec = r.record; track("confirm"); track("stage_complete", { stage: 5 });
        try { win.localStorage.removeItem(lsKey()); } catch (e) {}
        afterConfirm();
      }).catch(function (e) {
        busy = false; if (btn) { btn.disabled = false; btn.textContent = C.COPY.reveal.begin; }
        var p = flowEl.querySelector(".mr-err") || doc.createElement("p"); p.className = "mr-err"; p.setAttribute("role", "alert"); p.textContent = (e && e.message) || "That didn’t save. Please try again."; flowEl.querySelector(".mr-actions").appendChild(p);
      });
    }
    function saveRefine() {
      if (busy) return; busy = true;
      api({ action: "update", revolution: state.refine }).then(function (r) { busy = false; rec = r.record; state.refine = null; goRev(); enterAppHome(); })
        .catch(function (e) { busy = false; alertIn((e && e.message) || "That didn’t save. Please try again."); });
    }
    function alertIn(msg) { var p = doc.createElement("p"); p.className = "mr-err"; p.setAttribute("role", "alert"); p.textContent = msg; var a = flowEl.querySelector(".mr-actions"); if (a) a.appendChild(p); }
    function goRev() { try { if (typeof win.goToMyRevolution === "function") win.goToMyRevolution(); if (typeof win.rfGo === "function") win.rfGo("rev"); } catch (e) {} }

    function exitFlow() {
      track("exit", { stage: state && state.q ? stageOf(state.q) : undefined });
      if (mode === "assess") save(true);
      state.refine = null; hide(); if (win.MM && win.MM.goHome) win.MM.goHome(rec && rec.status === "confirmed" ? "filled" : "notset");
    }

    // ---------- events
    function onClick(e) {
      var cz = e.target.closest && e.target.closest(".cine");
      if (cz && !e.target.closest("button,a,[data-act]")) { cz.classList.add("cine-done"); return; }
      var t = e.target.closest && e.target.closest("[data-act],[data-opt],[data-unsure],[data-rate],[data-pat]"); if (!t || !flowEl.contains(t)) return;
      if (t.hasAttribute("data-pat")) {
        var qp = findQuestion(state.q, state, C), ap = ans(qp.id), pid = t.getAttribute("data-pat"), pv = t.getAttribute("data-v");
        ap.pat = ap.pat || {}; ap.pat[pid] = pv;
        var card = t.closest(".mr-pat"); if (card) { card.classList.add("is-set"); card.querySelectorAll("[data-pat]").forEach(function (b) { var on = b === t; b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); }); }
        var nbp = flowEl.querySelector('[data-act="next"]'); if (nbp) nbp.disabled = !canNext(qp);
        save(); return;
      }
      if (t.hasAttribute("data-rate")) {
        var qr = findQuestion(state.q, state, C), ar = ans(qr.rateOf || qr.id), rid = t.getAttribute("data-rate");
        ar.sliders = ar.sliders || {}; ar.sliders[rid] = Number(t.getAttribute("data-v"));
        var grp = t.closest(".mr-rate");
        if (grp) { grp.classList.add("is-set"); grp.querySelectorAll("[data-rate]").forEach(function (b) { var on = b === t; b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); }); }
        var nbr = flowEl.querySelector('[data-act="next"]'); if (nbr) nbr.disabled = !canNext(qr);
        save(); return;
      }
      if (t.tagName === "A" || t.getAttribute("href") === "#") e.preventDefault();
      if (t.hasAttribute("data-opt") || t.hasAttribute("data-unsure") || ((t.getAttribute("data-act") || "").indexOf("ins-") === 0)) {
        e.preventDefault();
        try { t.focus({ preventScroll: true }); } catch (err) {}
      }
      if (t.hasAttribute("data-unsure")) {
        var qU = findQuestion(state.q, state, C), aU = ans(qU.id), uid = t.getAttribute("data-unsure");
        aU.sliders = aU.sliders || {};
        aU.sliders[uid] = "unsure";
        var wrapU = t.closest(".mr-slider");
        if (wrapU) {
          wrapU.classList.remove("is-unset", "is-set");
          wrapU.classList.add("is-unsure");
          var slU = wrapU.querySelector("[data-slider]");
          if (slU) { slU.disabled = true; slU.setAttribute("aria-valuetext", C.COPY.notSure); }
          var bU = flowEl.querySelector('[data-val="' + uid + '"]');
          if (bU) bU.textContent = C.COPY.notSure;
          t.classList.add("on");
        }
        var nbU = flowEl.querySelector('[data-act="next"]'); if (nbU) nbU.disabled = !canNext(qU);
        save();
        return;
      }
      var act = t.getAttribute("data-act");
      if (t.hasAttribute("data-opt")) {
        var q = findQuestion(state.q, state, C), a = ans(q.id), id = t.getAttribute("data-opt");
        if (q.type === "multi") {
          var s = [].concat(a.sel || []), k = s.indexOf(id);
          if (k >= 0) s.splice(k, 1);
          else if (q.strictMax && q.max && s.length >= q.max) { flashMax(q); return; }
          else { if (q.max && s.length >= q.max) s.shift(); s.push(id); }
          if (q.mb && k < 0) { // "Nothing yet" clears the other picks, and picking anything else clears "Nothing yet"
            var oo = optionsFor(q, state, C), me = oo.filter(function (o) { return o.id === id; })[0];
            if (me && me.exclusive) s = [id];
            else s = s.filter(function (x) { var o = oo.filter(function (y) { return y.id === x; })[0]; return !(o && o.exclusive); });
          }
          a.sel = s;
        }
        else a.sel = a.sel === id ? null : id;
        if (q.id === "s1_area") { state.indicators = null; state.contributing = null; }
        if (q.id === "s4_connected") delete state.answers.s4_first;
        if (q.ky) { state.profile = state.profile || {}; state.profile[q.id.replace("ky_", "")] = a.sel || null; }
        flowEl.querySelectorAll("[data-opt]").forEach(function (b) { var on = q.type === "multi" ? (a.sel || []).indexOf(b.getAttribute("data-opt")) >= 0 : a.sel === b.getAttribute("data-opt"); b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
        if (q.other) {
          var ot = flowEl.querySelector("[data-other-text]"), showOther = [].concat(a.sel || []).indexOf(q.other.id) >= 0;
          if (ot) { ot.hidden = !showOther; if (showOther && id === q.other.id) setTimeout(function () { try { ot.focus({ preventScroll: true }); ot.scrollIntoView({ block: "center", behavior: "smooth" }); } catch (e) {} }, 60); }
        }
        var nb = flowEl.querySelector('[data-act="next"]'); if (nb) nb.disabled = !canNext(q);
        save(); return;
      }
      if (act === "exit") return exitFlow();
      if (act === "later") { track("welcome_later"); state.welcomeSeen = true; save(true); hide(); if (win.MM && win.MM.goHome) win.MM.goHome("notset"); return; }
      if (act === "consent-yes") return lookBack();
      if (act === "consent-no") { state.consent = false; state.insights = []; state.suggestedCategory = null; track("consent_no"); state.welcomeSeen = true; return begin(); }
      if (act === "begin") { state.welcomeSeen = true; return begin(); }
      if (act === "resume") { track("resume"); if (state.phase === "cine") { if (Number(state.cine) === 4) { state.phase = "moment"; return renderMoment(); } return renderCine(state.cine || 1); } if (state.phase === "transition") return renderTransition(state.transitionFor); if (state.phase === "light") { startSynthesis(); return renderLight(); } if (state.phase === "confidence") return renderConfidence(); if (state.phase === "moment") return renderMoment(); if (state.phase === "reveal") return renderReveal(); if (state.phase === "insights") return renderInsights(); if (!state.q) return begin(); state.phase = "q"; return renderQuestion(); }
      if (act === "restart") { track("restart"); var keep = { consent: state.consent, consentAt: state.consentAt, insights: state.insights, suggestedCategory: state.suggestedCategory, welcomeSeen: true }; state = Object.assign(freshState(), keep); return begin(); }
      if (act === "ins-keep" || act === "ins-leave" || act === "ins-change") {
        var i = Number(t.getAttribute("data-i")), ins = state.insights[i];
        if (act === "ins-keep") { ins.status = "keep"; track("insight_confirm"); }
        if (act === "ins-leave") { ins.status = "leave"; track("insight_ignore"); }
        if (act === "ins-change") { ins.status = "editing"; save(); return renderInsights(true); }
        var card = t.closest(".mr-insight");
        if (card) { card.querySelectorAll(".mr-chip").forEach(function (ch) { ch.classList.remove("on"); }); t.classList.add("on"); }
        save();
        return;
      }
      if (act === "ins-save") { var j = Number(t.getAttribute("data-i")), el = flowEl.querySelector('[data-ins-edit="' + j + '"]'); state.insights[j].text = clean(el && el.value, 220) || state.insights[j].text; state.insights[j].status = "change"; state.insights[j].themes = uniq((state.insights[j].themes || []).concat(themesFromText(state.insights[j].text, C))); track("insight_correct"); save(); return renderInsights(true); }
      if (act === "home-previews") { hide(); try { win.location.replace(win.location.pathname); } catch (e) {} return; }
      if (act === "home-checkin") return enterAppHome("checkin");
      if (act === "home-activation") return enterAppHome("activation");
      if (act === "home-back") return enterAppHome();
      if (act === "home-checkin-save") { markChecked(); return enterAppHome(); }
      if (act === "next") return goNext();

      if (act === "back") { if (!previewMode && navPushed > 0) { win.history.back(); return; } return backOne(); }
      if (act === "after-transition") { state.phase = "q"; track("stage_start", { stage: stageOf(state.q) }); save(); return renderQuestion(); }
      if (act === "to-confidence") { var go = function () { renderReveal(); }; if (synthP) { loadingScreen("Bringing it together…"); Promise.race([synthP, new Promise(function (r) { setTimeout(r, 6000); })]).then(go); } else go(); return; }
      if (act === "to-reveal") return renderReveal();
      if (act === "moment-go") { return momentToApp(); }
      if (act === "edit") return renderReveal(t.getAttribute("data-key"));
      if (act === "edit-done") { readEdits(); return renderReveal(); }
      if (act === "refine") { track("refine"); mode = "refine"; if (rec && rec.revolution && !state.refine) state.refine = JSON.parse(JSON.stringify(rec.revolution)); return renderReveal("all"); }
      if (act === "date") { if (flowEl.querySelector("[data-f],[data-ind]")) readEdits(); return renderDate(); }
      if (act === "date-save") {
        var v = (flowEl.querySelector("[data-date]") || {}).value, today = torontoToday();
        if (/^\d{4}-\d{2}-\d{2}$/.test(v || "") && v >= addDays(today, 7) && v <= addDays(today, 730)) {
          if (mode === "refine") { state.refine.customDate = true; state.refine.targetDate = v; }
          else { var sug = addDays(today, C.defaultDays); state.customDate = v !== sug; state.targetDate = state.customDate ? v : ""; if (state.draft) { state.draft.customDate = state.customDate; state.draft.targetDate = state.targetDate; } save(); }
          track("date_change");
        }
        return renderReveal();
      }
      if (act === "date-reset") { state.customDate = false; state.targetDate = ""; if (state.draft) { state.draft.customDate = false; state.draft.targetDate = ""; } save(); track("date_change"); return renderReveal(); }
      if (act === "date-cancel") return renderReveal();
      if (act === "cine-go") return cineGo(t.getAttribute("data-n") === "w" ? "w" : Number(t.getAttribute("data-n")), t);
      if (act === "confirm" && previewMode) { if (win.MM && win.MM.goHome) win.MM.goHome(); return; }
      if (act === "confirm") { if (flowEl.querySelector("[data-f],[data-ind]")) readEdits(); return confirmIt(); }
      if (act === "save-refine") return saveRefine();
    }
    function onInput(e) {
      var t = e.target;
      if (t.hasAttribute("data-ky-field")) {
        var qk = findQuestion(state.q, state, C), ak = ans(qk.id);
        ak.value = qk.type === "number" ? String(t.value).replace(/[^0-9]/g, "").slice(0, 3) : t.value.slice(0, 40);
        if (qk.id === "ky_name") { state.profile = state.profile || {}; state.profile.name = clean(ak.value, 40); syncName(); }
        else { state.profile = state.profile || {}; state.profile[qk.id.replace("ky_", "")] = ak.value; }
        var nbk = flowEl.querySelector('[data-act="next"]'); if (nbk) nbk.disabled = !canNext(qk);
        save(); return;
      }
      if (t.hasAttribute("data-other-text")) { var qo = findQuestion(state.q, state, C), ao = ans(qo.id); ao.otherText = t.value.slice(0, 600); save(); return; }
      if (t.hasAttribute("data-write")) { var q = findQuestion(state.q, state, C), a = ans(q.id); a.text = t.value.slice(0, 600); var nb = flowEl.querySelector('[data-act="next"]'); if (nb) nb.disabled = !canNext(q); save(); }
      if (t.hasAttribute("data-slider")) {
        var q2 = findQuestion(state.q, state, C), a2 = ans(q2.id), sid = t.getAttribute("data-slider");
        a2.sliders = a2.sliders || {};
        a2.sliders[sid] = Number(t.value);
        var wrap = t.closest(".mr-slider"); if (wrap) { wrap.classList.remove("is-unset", "is-unsure"); wrap.classList.add("is-set"); t.disabled = false; t.removeAttribute("aria-valuetext"); }
        var b = flowEl.querySelector('[data-val="' + sid + '"]'); if (b) b.textContent = t.value;
        var ub = wrap && wrap.querySelector("[data-unsure]"); if (ub) ub.classList.remove("on");
        var nb = flowEl.querySelector('[data-act="next"]'); if (nb) nb.disabled = !canNext(q2);
        save();
      }
      if (t.hasAttribute("data-date")) { var l = flowEl.querySelector("[data-date-label]"); if (l) l.textContent = fmtDate(t.value); }
    }

    // ---------- dashboard (My Revolution tab)
    function dashHost() { var sec = doc.getElementById("my-revolution"); return sec && (sec.querySelector(".wrap") || sec); }
    function paintDash() {
      var host = dashHost(); if (!host) return;
      var el = doc.getElementById("mr-dash");
      if (!el) { el = doc.createElement("div"); el.id = "mr-dash"; host.insertBefore(el, host.firstChild); el.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-mr]"); if (!b) return; if (b.getAttribute("data-mr") === "refine") { track("dashboard_refine"); state = state || freshState(); openFlow(); } else { openFlow(); } }); }
      if (rec && rec.status === "confirmed" && rec.revolution) {
        var r = rec.revolution, base = r.baseline;
        el.className = "mr-dash";
        el.innerHTML = '<p class="mr-eyebrow">My Revolution</p><h2 class="mr-dash-name">' + esc(r.name) + '</h2><p class="mr-dash-goal">' + esc(r.goal) + "</p>" +
          '<p class="mr-dash-dates">Began ' + esc(fmtDate(rec.startDate)) + " · Milestone " + esc(fmtDate(rec.targetDate)) + "</p>" +
          '<div class="mr-prog" role="img" aria-label="Starting point ' + fmtPct(base) + '. Today ' + fmtPct(base) + '. Goal 100%."><div class="mr-prog-bar"><span style="width:' + (base == null ? 0 : base) + '%"></span></div><div class="mr-prog-l"><span>Start ' + fmtPct(base) + "</span><span>Today " + fmtPct(base) + "</span><span>Goal 100%</span></div></div>" +
          '<div class="mr-dash-inds">' + r.indicators.map(function (i) { return '<div class="mr-dash-ind"><div class="mr-dash-ind-t"><span>' + esc(i.label) + "</span><b>" + (i.unsure ? "—" : esc(fmtPct(i.baseline))) + "</b></div>" + (i.baseline != null ? '<div class="mr-mini"><span style="width:' + i.baseline + '%"></span></div>' : "") + (i.checkIn ? '<p class="mr-checkin"><span class="mr-checkin-l">Daily check-in</span> ' + esc(i.checkIn) + "</p>" : "") + "</div>"; }).join("") + "</div>" +
          (r.outcome ? '<p class="mr-dash-l">Your 100%</p><p class="mr-dash-p">' + esc(r.outcome) + "</p>" : "") +
          (r.patterns && r.patterns.length ? '<p class="mr-dash-l">May be connected</p><p class="mr-dash-p">' + r.patterns.map(esc).join(" · ") + "</p>" : "") +
          '<p class="mr-dash-l">Life as a whole</p><p class="mr-dash-p">' + (r.holistic == null ? "—" : (r.holistic + "% when you began")) + "</p>" +
          '<button type="button" class="mr-link mr-dash-refine" data-mr="refine">Refine My Revolution</button>';
      } else {
        var started = state && hasProgress(state);
        el.className = "mr-dash mr-dash-empty";
        el.innerHTML = '<p class="mr-eyebrow">My Revolution</p><h2 class="mr-dash-name">' + (started ? "Your Revolution is waiting." : "Build your Revolution.") + '</h2><p class="mr-dash-goal">' + (started ? "Pick up right where you left off." : "A few minutes. Made for you.") + '</p><button type="button" class="mr-btn" data-mr="open">' + (started ? "Continue" : "Begin") + "</button>";
      }
    }
    function watchRev() {
      var last = "";
      var check = function () {
        var cur = doc.body.getAttribute("data-rf") || "";
        if (cur === "rev" && last !== "rev") { paintDash(); if (rec && rec.status === "confirmed") track("dashboard_view"); }
        last = cur;
      };
      try { new MutationObserver(check).observe(doc.body, { attributes: true, attributeFilter: ["data-rf"] }); } catch (e) {}
      check();
    }

    // ---------- start
    function start() {
      EMAIL = email(); if (!EMAIL) return;
      var link = doc.getElementById("rf-feat-rf-myrev");
      Promise.resolve(win.RF_MYREV_CONFIG || loadScript("rf-myrev-config.js")).then(function () {
        C = win.RF_MYREV_CONFIG; if (!C) return;
        return win.fetch("/api/my-revolution?email=" + encodeURIComponent(EMAIL), { credentials: "same-origin", cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; });
      }).then(function (d) {
        if (!d || !C) return;
        rec = d.record; entryKind = d.entry === "existing" ? "existing" : "new";
        var server = rec && rec.state && Object.keys(rec.state).length ? rec.state : null, local = null;
        try { local = JSON.parse(win.localStorage.getItem(lsKey()) || "null"); } catch (e) {}
        // Resume from whichever copy is newer (this device keeps answers if a save didn't reach the server).
        state = server;
        if (local && local.state && (!server || String(local.state.updatedAt || "") > String(server.updatedAt || ""))) state = local.state;
        if (state) state.entry = state.entry || entryKind;
        if (win.MM && win.MM.previewMoment) { previewCine(0); renderMoment(); return; }
        if (win.MM && win.MM.previewCine) { previewCine(win.MM.previewCine); return; }
        if (rec && rec.status === "confirmed") { state = state || freshState(); watchRev(); enterAppHome(); return; }
        watchRev(); paintDash();
        var h = (win.location.hash || "").slice(1);
        if (h === "my-revolution-start") { state = state || freshState(); openFlow(); return; }
        if ((!rec || rec.status !== "confirmed") && !(state && (state.welcomeSeen || hasProgress(state)))) { state = state || freshState(); openFlow(); }
      }).catch(function () {});
      void link;
    }
    win.rfMyRevolutionOpen = function () { if (win.MM && win.MM.previewCine) return; if (C) { state = state || freshState(); openFlow(); } };
    win.addEventListener("popstate", function (e) { try { onPopState(e); } catch (err) {} });
    var tries = 0;
    (function wait() { if (email()) start(); else if (++tries < 80) setTimeout(wait, 250); })();
  }

  var api = Object.assign({ boot: boot }, engine);
  return api;
});
