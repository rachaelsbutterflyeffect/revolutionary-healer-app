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

  function categoryOf(state) {
    var a = state.answers && state.answers.s1_area;
    return (a && a.sel) || state.inferredCategory || "";
  }

  function optionsFor(q, state, C) {
    C = C || cfg();
    if (q.source === "categories") return C.CATEGORIES.map(function (c) { return { id: c.id, label: c.name, line: c.line, themes: c.themes }; });
    if (q.source === "contributing") return contributingOptions(state, C);
    if (q.source === "chosenContributing") {
      var picked = (state.answers.s4_connected && state.answers.s4_connected.sel) || [];
      return contributingOptions(state, C).filter(function (o) { return picked.indexOf(o.id) >= 0; });
    }
    if (q.ai) return (q.options || []).map(function (label, i) { return { id: "o" + i, label: label, themes: themesFromText(label, C) }; });
    var list = q.byCategory ? (q.byCategory[categoryOf(state)] || []) : (q.options || []);
    if (q.id === "s1_why") return list.slice();
    return orderByThemes(list, themeScores(state, C));
  }

  // Theme weights from everything they've shared: picks, their own words, kept insights, their category.
  function themeScores(state, C) {
    C = C || cfg();
    var W = C.SCORING.indicatorThemeWeight, s = {};
    function add(list, w) { (list || []).forEach(function (t) { if (C.THEMES[t]) s[t] = (s[t] || 0) + w; }); }
    var cat = C.CATEGORIES.filter(function (c) { return c.id === categoryOf(state); })[0];
    if (cat) add(cat.themes, 1);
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
    return q.byCategory ? (q.byCategory[categoryOf(state)] || []) : (q.options || []);
  }
  function orderByThemes(list, scores) {
    return list.map(function (o, i) { var sc = 0; (o.themes || []).forEach(function (t) { sc += scores[t] || 0; }); return { o: o, i: i, sc: sc }; })
      .sort(function (a, b) { return b.sc - a.sc || a.i - b.i; }).map(function (x) { return x.o; });
  }

  function pickIndicators(state, C) {
    C = C || cfg();
    var lib = C.INDICATORS[categoryOf(state)] || [];
    return orderByThemes(lib, themeScores(state, C)).slice(0, 3).map(function (x) { return x.id; });
  }
  function indicatorById(cat, id, C) { return (C.INDICATORS[cat] || []).filter(function (x) { return x.id === id; })[0]; }

  function contributingOptions(state, C) {
    C = C || cfg();
    var cat = categoryOf(state);
    if (state.contributing && state.contributing.length) return state.contributing.map(function (id) { return C.CONTRIBUTING.filter(function (x) { return x.id === id; })[0]; }).filter(Boolean);
    // Anything already one of their three indicators is not offered again (no repeats); the rest is ranked by
    // everything they've shared, across all five categories, so related areas can surface.
    var core = (state.indicators || pickIndicators(state, C)).map(function (id) { var i = indicatorById(cat, id, C); return i && i.themes[0]; });
    return orderByThemes(C.CONTRIBUTING.filter(function (x) { return core.indexOf(x.themes[0]) < 0; }), themeScores(state, C)).slice(0, 5);
  }

  function findQuestion(id, state, C) {
    C = C || cfg();
    if (/^ai_\d$/.test(id)) { var f = state.ai && state.ai[id.slice(3)]; return f ? { id: id, stage: Number(id.slice(3)), type: "single", prompt: f.prompt, options: f.options, ai: true, writeIn: true } : null; }
    return C.QUESTIONS.filter(function (q) { return q.id === id; })[0] || null;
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
      out.push(q.id);
      Object.keys(state.ai || {}).forEach(function (st) { if (state.ai[st].after === q.id) out.push("ai_" + st); });
    });
    void themes;
    return out;
  }

  function toPct(v, C) { return Math.round((Number(v) || 0) / C.SCORING.scale * 100); }
  function avg(list) { return list.length ? list.reduce(function (a, b) { return a + b; }, 0) / list.length : 0; }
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
    var progQ = findQuestion("s2_progress", state, C), progOpts = optionsForRaw(progQ, state, C);
    var prog = progOpts.filter(function (o) { return ((a.s2_progress && a.s2_progress.sel) || []).indexOf(o.id) >= 0; }).map(function (o) { return o.label; });
    var outcome = a.s2_progress && a.s2_progress.text ? sentence(a.s2_progress.text) : prog.map(sentence).join(" ");
    var sliders = (a.s2_baseline && a.s2_baseline.sliders) || {};
    var indicators = (state.indicators || pickIndicators(state, C)).map(function (id) {
      var ind = indicatorById(cat, id, C) || { id: id, label: id };
      return { id: id, label: ind.label, baseline: toPct(sliders[id] != null ? sliders[id] : C.SCORING.sliderStart, C) };
    });
    var holisticDetail = {}, hv = [];
    ["s3_a", "s3_b"].forEach(function (qid) { var s = (a[qid] && a[qid].sliders) || {}; Object.keys(s).forEach(function (k) { holisticDetail[k] = toPct(s[k], C); hv.push(s[k]); }); });
    var picked = (a.s4_connected && a.s4_connected.sel) || [], first = a.s4_first && a.s4_first.sel;
    var pats = C.CONTRIBUTING.filter(function (x) { return picked.indexOf(x.id) >= 0; });
    pats.sort(function (x, y) { return (y.id === first) - (x.id === first); });
    var patterns = pats.map(function (x) { return x.label; });
    if (a.s4_connected && a.s4_connected.text) patterns.push(sentence(a.s4_connected.text).replace(/\.$/, "").slice(0, 80));
    var d = {
      category: cat, name: name, goal: goal, outcome: outcome,
      indicators: indicators, baseline: Math.round(avg(indicators.map(function (i) { return i.baseline; }))),
      holistic: Math.round(avg(hv) / C.SCORING.scale * 100), holisticDetail: holisticDetail,
      patterns: patterns.slice(0, 5),
      themes: Object.keys(scores).sort(function (x, y) { return scores[y] - scores[x]; }).slice(0, 8),
      customDate: !!state.customDate, targetDate: state.customDate ? state.targetDate : ""
    };
    if (cat === "spiritual-gifts" && root && root.RF_SG_RECO) { var sgp = root.RF_SG_RECO.payload(a, root.ACTIVATION_DETAILS); if (sgp) { d.focus = sgp.focus; d.confirmedPatterns = sgp.confirmedPatterns; d.recommended = sgp.recommended; } }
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

  var engine = { themesFromText: themesFromText, themeScores: themeScores, optionsFor: optionsFor, questionList: questionList, pickIndicators: pickIndicators, contributingOptions: contributingOptions, buildDraft: buildDraft, addDays: addDays, fmtDate: fmtDate, torontoToday: torontoToday, suggestedDate: suggestedDate, categoryOf: categoryOf, findQuestion: findQuestion };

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
    // Spiritual Gifts recommendations (data file, engine, renderer) load only for a Spiritual Gifts Revolution or its answers.
    var sgLoad = null, sgTried = false;
    function needsSG(r, st) { return !!((r && r.category === "spiritual-gifts") || (st && st.answers && st.answers.mb_struggle)); }
    function loadSG() {
      if (win.RF_SG_RECO) return Promise.resolve();
      if (!sgLoad) sgLoad = loadScript("/rf-sg-config.js").then(function () { return loadScript("/rf-sg.js"); }).then(function () { return loadScript("/rf-sg-reco.js"); }).catch(function () {}).then(function () { sgTried = true; });
      return sgLoad;
    }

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
      return flowEl;
    }
    function show() { ensureFlow(); open = true; flowEl.hidden = false; doc.documentElement.classList.add("mr-open"); }
    function hide() { open = false; if (flowEl) { flowEl.hidden = true; flowEl.innerHTML = ""; } doc.documentElement.classList.remove("mr-open"); }
    function paint(html, cls) { ensureFlow(); flowEl.className = "mr-screen-" + (cls || "q") + (RM ? " mr-rm" : ""); flowEl.innerHTML = '<div class="mr-inner">' + html + "</div>"; flowEl.scrollTop = 0; var f = flowEl.querySelector("[data-autofocus]"); if (f) try { f.focus({ preventScroll: true }); } catch (e) {} }
    function orb(level, extra) {
      var lv = Math.max(0, Math.min(1, level || 0)), r = 70, circ = 2 * Math.PI * r;
      return '<div class="mr-orbwrap ' + (extra || "") + '" style="--lit:' + lv.toFixed(2) + '"><svg class="mr-meter" viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="' + r + '" class="mr-meter-bg"/><circle cx="80" cy="80" r="' + r + '" class="mr-meter-fg" style="stroke-dasharray:' + circ.toFixed(1) + ';stroke-dashoffset:' + (circ * (1 - lv)).toFixed(1) + '"/></svg><div class="mr-orb" aria-hidden="true"></div></div>';
    }
    function topbar(back) {
      return '<div class="mr-top">' + (back ? '<button type="button" class="mr-link mr-back" data-act="back" aria-label="Back">‹ Back</button>' : "<span></span>") +
        '<button type="button" class="mr-link" data-act="exit">' + esc(C.COPY.exit) + "</button></div>";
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
      if (entryKind === "existing" && state.consent == null) renderWelcome(); else renderIntro();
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
      var n = C.COPY.newIntro;
      paint(orb(0.12, "mr-orb-sm") + '<p class="mr-eyebrow">My Revolution</p><h1 class="mr-h1" data-autofocus tabindex="-1">' + esc(n.title) + '</h1><p class="mr-body">' + esc(n.body) + '</p><p class="mr-small">' + esc(n.note) + "</p>" +
        '<div class="mr-actions"><button type="button" class="mr-btn" data-act="begin">' + esc(n.go) + '</button><button type="button" class="mr-link" data-act="later">' + esc(n.later) + "</button></div>", "intro");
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
    function renderInsights() {
      state.phase = "insights"; track("insights_view"); save();
      var I = C.COPY.insights, h = orb(0.18, "mr-orb-sm") + '<h1 class="mr-h1" data-autofocus tabindex="-1">' + esc(I.title) + "</h1>";
      if (!state.insights.length) h += '<p class="mr-body">' + esc(I.none) + "</p>";
      else {
        h += '<p class="mr-body mr-muted">' + esc(I.sub) + '</p><div class="mr-insights">';
        state.insights.forEach(function (ins, i) {
          h += '<div class="mr-insight ' + (ins.status ? "is-" + ins.status : "") + '" data-i="' + i + '">' +
            (ins.status === "editing" ? '<textarea class="mr-input" data-ins-edit="' + i + '" rows="3" aria-label="Change this">' + esc(ins.text) + '</textarea><div class="mr-row"><button type="button" class="mr-chip on" data-act="ins-save" data-i="' + i + '">Save</button></div>'
              : '<p class="mr-ins-text">' + esc(ins.text) + '</p><div class="mr-row">' +
                '<button type="button" class="mr-chip ' + (ins.status === "keep" ? "on" : "") + '" data-act="ins-keep" data-i="' + i + '">' + esc(I.keep) + "</button>" +
                '<button type="button" class="mr-chip ' + (ins.status === "change" ? "on" : "") + '" data-act="ins-change" data-i="' + i + '">' + esc(I.change) + "</button>" +
                '<button type="button" class="mr-chip ' + (ins.status === "leave" ? "on" : "") + '" data-act="ins-leave" data-i="' + i + '">' + esc(I.leave) + "</button></div>") + "</div>";
        });
        h += "</div>";
      }
      h += '<div class="mr-actions"><button type="button" class="mr-btn" data-act="begin">' + esc(C.COPY.next) + '</button><button type="button" class="mr-link" data-act="consent-no">Start fresh instead</button></div>';
      paint(topbar(false) + h, "insights");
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
    function personalLine(q) {
      var ack = state.acks[q.id];
      if (ack) return '<p class="mr-ack">' + esc(ack) + "</p>";
      if (q.id === "s2_pattern") { var d = buildDraft(state, null, C); if (d.goal) return '<p class="mr-ack">You want to ' + esc(d.goal.charAt(0).toLowerCase() + d.goal.slice(1).replace(/\.$/, "")) + ".</p>"; }
      return "";
    }
    function renderQuestion() {
      var q = findQuestion(state.q, state, C);
      if (!q) { state.q = list()[0]; q = findQuestion(state.q, state, C); }
      if (q.id === "s2_baseline" && !state.indicators) state.indicators = pickIndicators(state, C);
      if (q.id === "s4_connected" && !state.contributing) state.contributing = contributingOptions(state, C).map(function (o) { return o.id; });
      var a = state.answers[q.id] || {}, h = topbar(list().indexOf(q.id) > 0) + stageDots(q.stage) + personalLine(q);
      h += '<h1 class="mr-h1 mr-q" data-autofocus tabindex="-1">' + esc(fill(q.prompt)) + "</h1>";
      if (q.sub) h += '<p class="mr-small">' + esc(q.sub) + "</p>";
      if (q.type === "sliders") {
        var sl = q.source === "indicators" ? state.indicators.map(function (id) { var ind = (C.INDICATORS[categoryOf(state)] || []).filter(function (x) { return x.id === id; })[0] || { id: id, label: id, statement: id }; return { id: id, label: ind.statement }; }) : q.sliders;
        h += '<div class="mr-sliders">';
        sl.forEach(function (s) {
          var v = a.sliders && a.sliders[s.id] != null ? a.sliders[s.id] : C.SCORING.sliderStart;
          h += '<label class="mr-slider"><span class="mr-slider-top"><span>' + esc(s.label) + '</span><b data-val="' + esc(s.id) + '">' + v + '</b></span><input type="range" min="0" max="' + C.SCORING.scale + '" step="1" value="' + v + '" data-slider="' + esc(s.id) + '" aria-label="' + esc(s.label) + '"></label>';
        });
        h += "</div>";
      } else {
        var opts = optionsFor(q, state, C), sel = [].concat(a.sel || []);
        h += '<div class="mr-opts" role="' + (q.type === "multi" ? "group" : "radiogroup") + '">';
        opts.forEach(function (o) {
          var on = sel.indexOf(o.id) >= 0, sug = q.source === "categories" && state.suggestedCategory === o.id;
          h += '<button type="button" class="mr-opt' + (on ? " on" : "") + '" data-opt="' + esc(o.id) + '" role="' + (q.type === "multi" ? "checkbox" : "radio") + '" aria-checked="' + on + '"><span class="mr-opt-l">' + esc(o.label) + "</span>" + (o.line ? '<span class="mr-opt-s">' + esc(o.line) + "</span>" : "") + (sug ? '<span class="mr-tag">From what you’ve shared</span>' : "") + "</button>";
        });
        h += "</div>";
      }
      if (q.writeIn) h += '<textarea class="mr-input mr-write" rows="2" data-write placeholder="' + esc(C.COPY.writeIn) + '" aria-label="' + esc(C.COPY.writeIn) + '">' + esc(a.text || "") + "</textarea>";
      h += '<div class="mr-actions mr-bottom-actions"><button type="button" class="mr-btn" data-act="next"' + (canNext(q) ? "" : " disabled") + ">" + esc(C.COPY.next) + "</button></div>";
      paint(h, "q");
    }
    function canNext(q) {
      var a = state.answers[q.id] || {};
      if (q.type === "sliders" || q.allowNone) return true;
      return [].concat(a.sel || []).length > 0 || !!clean(a.text);
    }
    function ans(qid) { return state.answers[qid] || (state.answers[qid] = {}); }

    function goNext() {
      if (busy) return;
      var q = findQuestion(state.q, state, C), a = ans(q.id);
      if (q.type === "sliders" && !a.sliders) { a.sliders = {}; flowEl.querySelectorAll("[data-slider]").forEach(function (el) { a.sliders[el.getAttribute("data-slider")] = Number(el.value); }); }
      var text = clean(a.text);
      var after = function () {
        if (q.id === "s1_area" && !a.sel && text) state.inferredCategory = inferCategory(text);
        if (q.id === "s1_area") { state.indicators = null; state.contributing = null; }
        var L = list(), i = L.indexOf(q.id), next = L[i + 1];
        save();
        if (!next) { finishStage(q.stage, null); return; }
        var ns = stageOf(next);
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
      if (stage >= 4 || !next) { state.phase = "light"; save(true); startSynthesis(); renderLight(); return; }
      state.phase = "transition"; state.transitionFor = stage; save(true); renderTransition(stage);
    }
    function renderTransition(stage) {
      track("transition", { stage: stage });
      var t = C.COPY.transitions[stage];
      paint(topbar(false) + '<div class="mr-trans">' + orb(levelFor(), "mr-orb-lg mr-grow") + '<h1 class="mr-h1 mr-center mr-fade" data-autofocus tabindex="-1">' + esc(t.title) + '</h1><p class="mr-body mr-center mr-fade2">' + esc(t.body) + '</p></div><div class="mr-actions"><button type="button" class="mr-btn mr-fade2" data-act="after-transition">' + esc(C.COPY.next) + "</button></div>", "transition");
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
    function draft() {
      if (!state.draft) state.draft = buildDraft(state, aiDraft, C);
      return state.draft;
    }
    function graph(b, dateLabel) {
      var y = function (p) { return 150 - (p / 100) * 118; }, sx = 28, ex = 292, sy = y(b), ey = y(100);
      var path = "M" + sx + "," + sy.toFixed(1) + " C" + (sx + 110) + "," + (sy + 4).toFixed(1) + " " + (ex - 120) + "," + ey.toFixed(1) + " " + ex + "," + ey.toFixed(1);
      return '<svg class="mr-graph" viewBox="0 0 320 196" role="img" aria-label="An illustration of a possible path from ' + b + "% today to 100% by " + esc(dateLabel) + '">' +
        '<defs><linearGradient id="mrfill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D2B475" stop-opacity=".22"/><stop offset="1" stop-color="#D2B475" stop-opacity="0"/></linearGradient></defs>' +
        '<line x1="' + sx + '" y1="158" x2="' + ex + '" y2="158" class="mr-axis"/>' +
        '<path d="' + path + " L" + ex + ",158 L" + sx + ',158 Z" fill="url(#mrfill)" class="mr-area"/>' +
        '<path d="' + path + '" class="mr-path"/>' +
        '<circle cx="' + sx + '" cy="' + sy.toFixed(1) + '" r="5" class="mr-dot-start"/><circle cx="' + ex + '" cy="' + ey.toFixed(1) + '" r="6" class="mr-dot-end"/>' +
        '<text x="' + sx + '" y="178" class="mr-gt">Today · ' + b + '%</text><text x="' + ex + '" y="178" text-anchor="end" class="mr-gt">' + esc(dateLabel) + '</text>' +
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
    function renderReveal(editKey) {
      var R = C.COPY.reveal, confirmed = mode === "refine", d = confirmed ? JSON.parse(JSON.stringify(rec.revolution)) : draft();
      if (confirmed && !state.refine) state.refine = d; if (confirmed) d = state.refine;
      if (!confirmed) { state.phase = "reveal"; save(); }
      if (!editKey) { track("reveal_view"); if (!confirmed) track("stage_start", { stage: 5 }); }
      var all = editKey === "all", ed = function (k) { return all || editKey === k; };
      var date = confirmed ? (d.customDate && d.targetDate ? d.targetDate : rec.targetDate) : (state.customDate ? state.targetDate : suggestedDate(state, C));
      var h = topbar(false) + (confirmed ? "" : stageDots(5)) + '<p class="mr-eyebrow mr-center">' + esc(R.title) + "</p>";
      h += ed("name") ? '<input class="mr-input mr-name-in" data-f="name" value="' + esc(d.name) + '" aria-label="Revolution name" maxlength="60">' : '<button type="button" class="mr-name" data-act="edit" data-key="name" data-autofocus>' + esc(d.name) + "</button>";
      h += '<p class="mr-small mr-center">' + esc(R.sub) + "</p>";
      h += revRow("goal", "Your goal", esc(d.goal || "Add your goal"), '<textarea class="mr-input" data-f="goal" rows="2">' + esc(d.goal) + "</textarea>", ed("goal"));
      h += revRow("outcome", "When it’s changed (your 100%)", esc(d.outcome || "Add how you’ll know"), '<textarea class="mr-input" data-f="outcome" rows="3">' + esc(d.outcome) + "</textarea>", ed("outcome"));
      var indV = d.indicators.map(function (i) { return '<span class="mr-ind"><span>' + esc(i.label) + "</span><b>" + i.baseline + "%</b></span>"; }).join("");
      var indE = d.indicators.map(function (i, k) { return '<div class="mr-ind-ed"><input class="mr-input" data-ind="' + k + '" value="' + esc(i.label) + '" aria-label="Indicator ' + (k + 1) + '" maxlength="60"><input class="mr-input mr-num" type="number" min="0" max="100" data-indb="' + k + '" value="' + i.baseline + '" aria-label="Starting % for indicator ' + (k + 1) + '"></div>'; }).join("");
      h += revRow("indicators", "Three things we’ll watch", indV, indE, ed("indicators"));
      h += revRow("baseline", "Your starting point", '<span class="mr-big">' + d.baseline + "%</span>", '<input class="mr-input mr-num" type="number" min="0" max="100" data-f="baseline" value="' + d.baseline + '" aria-label="Starting point %">', ed("baseline"));
      h += revRow("patterns", "May be connected", d.patterns.length ? d.patterns.map(esc).join("<br>") : "Nothing for now", '<textarea class="mr-input" data-f="patterns" rows="3" aria-label="One per line">' + esc(d.patterns.join("\n")) + '</textarea><p class="mr-small">One per line.</p>', ed("patterns"));
      h += '<div class="mr-rv"><p class="mr-rv-l">Your milestone</p><button type="button" class="mr-rv-v" data-act="date">' + esc(fmtDate(date)) + ' <span class="mr-teal">Change</span></button></div>';
      h += '<div class="mr-rv mr-rv-quiet"><p class="mr-rv-l">Life as a whole right now</p><p class="mr-rv-plain">' + d.holistic + "%</p></div>";
      var editing = !!editKey;
      h += '<div class="mr-actions">' + (editing ? '<button type="button" class="mr-btn" data-act="edit-done">' + esc(R.done) + "</button>" :
        (confirmed ? '<button type="button" class="mr-btn" data-act="save-refine">Save changes</button><button type="button" class="mr-btn mr-btn-ghost" data-act="refine">' + esc(R.refine) + "</button>"
          : '<button type="button" class="mr-btn" data-act="confirm">' + esc(R.begin) + '</button><button type="button" class="mr-btn mr-btn-ghost" data-act="refine">' + esc(R.refine) + "</button>")) + "</div>";
      paint(h, "reveal");
    }
    function readEdits() {
      var d = mode === "refine" ? state.refine : draft();
      flowEl.querySelectorAll("[data-f]").forEach(function (el) {
        var f = el.getAttribute("data-f"), v = el.value;
        if (f === "baseline") d.baseline = Math.max(0, Math.min(100, Math.round(Number(v) || 0)));
        else if (f === "patterns") d.patterns = v.split("\n").map(function (x) { return clean(x, 80); }).filter(Boolean).slice(0, 5);
        else if (f === "name") d.name = clean(v, 60) || d.name;
        else d[f] = clean(v, 320);
      });
      flowEl.querySelectorAll("[data-ind]").forEach(function (el) { var k = Number(el.getAttribute("data-ind")); d.indicators[k].label = clean(el.value, 60) || d.indicators[k].label; });
      flowEl.querySelectorAll("[data-indb]").forEach(function (el) { var k = Number(el.getAttribute("data-indb")); d.indicators[k].baseline = Math.max(0, Math.min(100, Math.round(Number(el.value) || 0))); });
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

    function confirmIt() {
      if (busy) return;
      if (needsSG(null, state) && !win.RF_SG_RECO && !sgTried) { busy = true; loadSG().then(function () { busy = false; confirmIt(); }); return; }
      busy = true;
      var btn = flowEl.querySelector('[data-act="confirm"]'); if (btn) { btn.disabled = true; btn.textContent = "Beginning…"; }
      var d = draft(), rev = Object.assign({}, d, { customDate: !!state.customDate, targetDate: state.customDate ? state.targetDate : "" });
      api({ action: "confirm", revolution: rev, entry: entryKind }).then(function (r) {
        busy = false; rec = r.record; track("confirm"); track("stage_complete", { stage: 5 });
        try { win.localStorage.removeItem(lsKey()); } catch (e) {}
        hide(); paintDash(); goRev();
      }).catch(function (e) {
        busy = false; if (btn) { btn.disabled = false; btn.textContent = C.COPY.reveal.begin; }
        var p = flowEl.querySelector(".mr-err") || doc.createElement("p"); p.className = "mr-err"; p.setAttribute("role", "alert"); p.textContent = (e && e.message) || "That didn’t save. Please try again."; flowEl.querySelector(".mr-actions").appendChild(p);
      });
    }
    function saveRefine() {
      if (busy) return; busy = true;
      api({ action: "update", revolution: state.refine }).then(function (r) { busy = false; rec = r.record; state.refine = null; hide(); paintDash(); })
        .catch(function (e) { busy = false; alertIn((e && e.message) || "That didn’t save. Please try again."); });
    }
    function alertIn(msg) { var p = doc.createElement("p"); p.className = "mr-err"; p.setAttribute("role", "alert"); p.textContent = msg; var a = flowEl.querySelector(".mr-actions"); if (a) a.appendChild(p); }
    function goRev() { try { if (typeof win.goToMyRevolution === "function") win.goToMyRevolution(); if (typeof win.rfGo === "function") win.rfGo("rev"); } catch (e) {} }

    function exitFlow() {
      track("exit", { stage: state && state.q ? stageOf(state.q) : undefined });
      if (mode === "assess") save(true);
      state.refine = null; hide(); paintDash();
    }

    // ---------- events
    function onClick(e) {
      var t = e.target.closest && e.target.closest("[data-act],[data-opt]"); if (!t || !flowEl.contains(t)) return;
      var act = t.getAttribute("data-act");
      if (t.hasAttribute("data-opt")) {
        var q = findQuestion(state.q, state, C), a = ans(q.id), id = t.getAttribute("data-opt");
        if (q.type === "multi") { var s = [].concat(a.sel || []), k = s.indexOf(id); if (k >= 0) s.splice(k, 1); else { if (q.max && s.length >= q.max) s.shift(); s.push(id); } a.sel = s; }
        else a.sel = a.sel === id ? null : id;
        if (q.id === "s1_area") { state.indicators = null; state.contributing = null; }
        if (q.id === "s4_connected") delete state.answers.s4_first;
        flowEl.querySelectorAll("[data-opt]").forEach(function (b) { var on = q.type === "multi" ? (a.sel || []).indexOf(b.getAttribute("data-opt")) >= 0 : a.sel === b.getAttribute("data-opt"); b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
        var nb = flowEl.querySelector('[data-act="next"]'); if (nb) nb.disabled = !canNext(q);
        save(); return;
      }
      if (act === "exit") return exitFlow();
      if (act === "later") { track("welcome_later"); state.welcomeSeen = true; save(true); hide(); paintDash(); return; }
      if (act === "consent-yes") return lookBack();
      if (act === "consent-no") { state.consent = false; state.insights = []; state.suggestedCategory = null; track("consent_no"); state.welcomeSeen = true; return begin(); }
      if (act === "begin") { state.welcomeSeen = true; return begin(); }
      if (act === "resume") { track("resume"); if (state.phase === "transition") return renderTransition(state.transitionFor); if (state.phase === "light") { startSynthesis(); return renderLight(); } if (state.phase === "confidence") return renderConfidence(); if (state.phase === "reveal") return renderReveal(); if (state.phase === "insights") return renderInsights(); if (!state.q) return begin(); state.phase = "q"; return renderQuestion(); }
      if (act === "restart") { track("restart"); var keep = { consent: state.consent, consentAt: state.consentAt, insights: state.insights, suggestedCategory: state.suggestedCategory, welcomeSeen: true }; state = Object.assign(freshState(), keep); return entryKind === "existing" && state.consent == null ? renderWelcome() : begin(); }
      if (act === "ins-keep" || act === "ins-leave" || act === "ins-change") {
        var i = Number(t.getAttribute("data-i")), ins = state.insights[i];
        if (act === "ins-keep") { ins.status = "keep"; track("insight_confirm"); }
        if (act === "ins-leave") { ins.status = "leave"; track("insight_ignore"); }
        if (act === "ins-change") { ins.status = "editing"; }
        return renderInsights();
      }
      if (act === "ins-save") { var j = Number(t.getAttribute("data-i")), el = flowEl.querySelector('[data-ins-edit="' + j + '"]'); state.insights[j].text = clean(el && el.value, 220) || state.insights[j].text; state.insights[j].status = "change"; state.insights[j].themes = uniq((state.insights[j].themes || []).concat(themesFromText(state.insights[j].text, C))); track("insight_correct"); return renderInsights(); }
      if (act === "next") return goNext();
      if (act === "back") return goBack();
      if (act === "after-transition") { state.phase = "q"; track("stage_start", { stage: stageOf(state.q) }); save(); return renderQuestion(); }
      if (act === "to-confidence") { var go = function () { renderConfidence(); }; if (synthP) { loadingScreen("Bringing it together…"); Promise.race([synthP, new Promise(function (r) { setTimeout(r, 6000); })]).then(go); } else go(); return; }
      if (act === "to-reveal") return renderReveal();
      if (act === "edit") return renderReveal(t.getAttribute("data-key"));
      if (act === "edit-done") { readEdits(); return renderReveal(); }
      if (act === "refine") { track("refine"); return renderReveal("all"); }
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
      if (act === "confirm") { if (flowEl.querySelector("[data-f],[data-ind]")) readEdits(); return confirmIt(); }
      if (act === "save-refine") return saveRefine();
    }
    function onInput(e) {
      var t = e.target;
      if (t.hasAttribute("data-write")) { var q = findQuestion(state.q, state, C), a = ans(q.id); a.text = t.value.slice(0, 600); var nb = flowEl.querySelector('[data-act="next"]'); if (nb) nb.disabled = !canNext(q); save(); }
      if (t.hasAttribute("data-slider")) { var q2 = findQuestion(state.q, state, C), a2 = ans(q2.id); a2.sliders = a2.sliders || {}; flowEl.querySelectorAll("[data-slider]").forEach(function (el) { a2.sliders[el.getAttribute("data-slider")] = Number(el.value); }); var b = flowEl.querySelector('[data-val="' + t.getAttribute("data-slider") + '"]'); if (b) b.textContent = t.value; save(); }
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
          '<div class="mr-prog" role="img" aria-label="Starting point ' + base + '%. Today ' + base + '%. Goal 100%."><div class="mr-prog-bar"><span style="width:' + base + '%"></span></div><div class="mr-prog-l"><span>Start ' + base + "%</span><span>Today " + base + "%</span><span>Goal 100%</span></div></div>" +
          '<div class="mr-dash-inds">' + r.indicators.map(function (i) { return '<div class="mr-dash-ind"><div class="mr-dash-ind-t"><span>' + esc(i.label) + "</span><b>" + i.baseline + '%</b></div><div class="mr-mini"><span style="width:' + i.baseline + '%"></span></div></div>'; }).join("") + "</div>" +
          (r.outcome ? '<p class="mr-dash-l">Your 100%</p><p class="mr-dash-p">' + esc(r.outcome) + "</p>" : "") +
          (r.patterns && r.patterns.length ? '<p class="mr-dash-l">May be connected</p><p class="mr-dash-p">' + r.patterns.map(esc).join(" · ") + "</p>" : "") +
          '<p class="mr-dash-l">Life as a whole</p><p class="mr-dash-p">' + r.holistic + '% when you began</p>' +
          '<button type="button" class="mr-link mr-dash-refine" data-mr="refine">Refine My Revolution</button>';
        if (win.RF_SG_RECO) win.RF_SG_RECO.paint(el, r); else if (needsSG(r)) loadSG().then(function () { if (win.RF_SG_RECO) win.RF_SG_RECO.paint(el, r); });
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
      Promise.resolve(win.RF_MYREV_CONFIG || loadScript("/rf-myrev-config.js")).then(function () {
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
        if (rec && rec.status === "confirmed") { state = state || freshState(); }
        watchRev(); paintDash();
        var h = (win.location.hash || "").slice(1);
        if (h === "my-revolution-start") { state = state || freshState(); openFlow(); return; }
        if ((!rec || rec.status !== "confirmed") && !(state && (state.welcomeSeen || hasProgress(state)))) { state = state || freshState(); openFlow(); }
      }).catch(function () {});
      void link;
    }
    win.rfMyRevolutionOpen = function () { if (C) { state = state || freshState(); openFlow(); } };
    var tries = 0;
    (function wait() { if (email()) start(); else if (++tries < 80) setTimeout(wait, 250); })();
  }

  var api = Object.assign({ boot: boot }, engine);
  return api;
});
