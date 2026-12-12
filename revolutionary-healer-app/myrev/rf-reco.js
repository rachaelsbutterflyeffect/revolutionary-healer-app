/* Scoring System B: content recommendation intelligence (Dec 11 2026). Mock-up only.
   Separate from System A (rf-mb.js), which decides the Revolution. This file only decides which activation supports it, and when.
   score = primary relevance x 50 + influence relevance x 30 + pattern relevance x 20 (weights below are configurable).
   No outside influences or no confirmed patterns: their weight is shared proportionally across what's left, so nobody is penalised.
   Weekly arc: weeks 1-3 tight focus, weeks 4-8 wider, weeks 9-12 callbacks of the first four. Tags come from rf-catalog.js (DRAFT, Rachael to review). */
(function (root) {
  "use strict";
  var CFG = { weights: { primary: 50, influence: 30, pattern: 20 }, supportFactor: 0.6, indicatorMatch: 0.7, outsideCategoryMatch: 0.5, answerMatch: 0.8,
    rejectedPenalty: 0.5, minScore: 20, minWide: 8 };
  var DAY = 864e5;
  // Dec 11 2026 (h): each path has its own engine (RH_ENGINES). The member's saved result says which one its answers came from.
  var ACT = null;
  function MB() { var E = root.RH_ENGINES; return (ACT && E && E[ACT]) || root.RH_MB; }
  function useEngine(mb) { ACT = (mb && mb.category) || null; }
  /* Dec 11 2026: every activation an engine lists for a subcategory (Mind & Body, Spiritual Gifts) also counts toward the weekly picks, weighted by its place in the list */
  (function () { var E = root.RH_ENGINES, c = root.RH_CATALOG; if (!E || !c || !c.items) return;
    Object.keys(E).forEach(function (k) { var S = E[k] && E[k].SUBS; if (!S) return;
      Object.keys(S).forEach(function (code) { (S[code].acts || []).forEach(function (a, i) { var it = c.items.filter(function (x) { return x.slug === a[1]; })[0];
        if (it) { it.subs = it.subs || {}; var roles = S[code].actRoles || []; var w = roles.length ? (roles[i] === "main" ? (i === 0 ? 1 : 0.8) : 0.45) : (i === 0 ? 1 : i === 1 ? 0.8 : 0.6); if (!(it.subs[code] >= w)) it.subs[code] = w; } }); }); }); })();
  function items() { return (root.RH_CATALOG && root.RH_CATALOG.items) || []; }
  function bySlug(s) { return items().filter(function (x) { return x.slug === s; })[0] || null; }
  function patById(id) { return ((MB() && MB().PATTERNS) || []).filter(function (p) { return p.id === id; })[0] || null; }
  function itemIndicators(it) { // indicators an activation serves, from its strongest Mind & Body and pattern tags
    var out = [], S = MB() ? MB().SUBS : {};
    Object.keys(it.subs || {}).forEach(function (k) { if (S[k] && it.subs[k] >= 0.8) S[k].ind.forEach(function (x) { out.push(x[0]); }); });
    Object.keys(it.pats || {}).forEach(function (k) { var p = patById(k); if (p && it.pats[k] >= 0.8) out.push(p.ind); });
    return out;
  }
  // The member profile System B reads, built from the saved System A result (mb).
  function profileFrom(mb) { useEngine(mb);
    mb = mb || {};
    var S = MB() ? MB().SUBS : {}, own = mb.primary && S[mb.primary] ? S[mb.primary].ind.map(function (x) { return x[0]; }) : [];
    return { primary: mb.primary, support: mb.support && mb.support.key, // only the indicators that belong to the main focus count as focus relevance
      indicators: (mb.indicators || []).map(function (i) { return i.id; }).filter(function (id) { return own.indexOf(id) >= 0; }),
      patterns: (mb.patternInfo || []).map(function (p) { return p.id; }),
      rejectedPatterns: ((MB() && MB().PATTERNS) || []).filter(function (p) { return (mb.rejectedPatterns || []).indexOf(p.name) >= 0; }).map(function (p) { return p.id; }),
      influences: (mb.influences || []).filter(function (f) { return f.status === "confirmed" && f.rating > 0; }),
      zeroed: (mb.influences || []).filter(function (f) { return f.rating === 0; }).map(function (f) { return f.key; }) };
  }
  function weightsFor(pr) { // redistribute unused weight proportionally
    var w = CFG.weights, use = { primary: w.primary, influence: pr.influences.length ? w.influence : 0, pattern: pr.patterns.length ? w.pattern : 0 };
    var tot = use.primary + use.influence + use.pattern, k = 100 / tot;
    return { primary: use.primary * k, influence: use.influence * k, pattern: use.pattern * k };
  }
  function infRelevance(it, f) {
    var r = 0, why = "";
    function up(v, w) { if (v > r) { r = v; why = w; } }
    if (f.subcategory) up(it.subs[f.subcategory] || 0, "tag " + f.subcategory);
    if (f.category && (it.cats || []).indexOf(f.category) >= 0) up(CFG.outsideCategoryMatch, "same category");
    (f.mbAreas || []).forEach(function (k) { up((it.subs[k] || 0) * CFG.answerMatch, "answer → " + k); });
    (f.patterns || []).forEach(function (k) { up((it.pats[k] || 0) * CFG.answerMatch, "answer → " + k); });
    return { r: r, why: why };
  }
  function scoreItem(it, pr, W) {
    var P = Math.max(it.subs[pr.primary] || 0, pr.support ? (it.subs[pr.support] || 0) * CFG.supportFactor : 0,
      itemIndicators(it).some(function (x) { return pr.indicators.indexOf(x) >= 0; }) ? CFG.indicatorMatch : 0);
    var I = 0, inf = null, infAll = {}; // strongest single influence match, scaled by their 0–4 rating
    pr.influences.forEach(function (f) { var m = infRelevance(it, f), v = (f.rating / 4) * m.r; infAll[f.key] = { r: m.r, why: m.why, rating: f.rating }; if (v > I) { I = v; inf = { key: f.key, name: f.response, rating: f.rating, why: m.why }; } });
    var T = 0, pat = null;
    pr.patterns.forEach(function (p) { var v = it.pats[p] || 0; if (v > T) { T = v; pat = p; } });
    var parts = { primary: P * W.primary, influence: I * W.influence, pattern: T * W.pattern }, score = parts.primary + parts.influence + parts.pattern;
    // respect what they said no to: an activation mostly about a rejected pattern is held back unless it's central to their focus
    var rej = pr.rejectedPatterns.filter(function (p) { return (it.pats[p] || 0) >= 0.8; });
    if (rej.length && P < 0.8 && T < 0.8) score *= CFG.rejectedPenalty;
    var driver = "primary";
    if (parts.influence > parts.primary && parts.influence >= parts.pattern) driver = "influence";
    else if (parts.pattern > parts.primary && parts.pattern > parts.influence) driver = "pattern";
    if (driver === "primary" && pr.support && (it.subs[pr.support] || 0) * CFG.supportFactor >= P - 1e-9 && (it.subs[pr.support] || 0) > (it.subs[pr.primary] || 0)) driver = "support";
    return { slug: it.slug, title: it.title, score: Math.round(score * 10) / 10, P: Math.round(P * 100) / 100, I: Math.round(I * 100) / 100, T: Math.round(T * 100) / 100,
      driver: driver, influence: inf, infAll: infAll, pattern: pat, rejectedHeldBack: rej, stages: it.stages, pre: it.pre, seasonal: it.seasonal };
  }
  function topTag(slug) { var it = bySlug(slug), b = "", v = -1; Object.keys((it && it.subs) || {}).forEach(function (k) { if (it.subs[k] > v) { v = it.subs[k]; b = k; } }); return b; }
  /* only activations that already exist in the live library (window.RH_LIVE_SLUGS, copied from ACTIVATION_DETAILS) can be recommended */
  function inLiveLibrary(it) { var g = typeof window !== "undefined" ? window : globalThis; return !g.RH_LIVE_SLUGS || g.RH_LIVE_SLUGS.indexOf(it.slug) >= 0; }
  function eligible(it, today) { return inLiveLibrary(it) && (!it.seasonal || !it.seasonUntil || today <= it.seasonUntil); }
  function rank(mb, today, saidIds) { useEngine(mb);
    today = today || new Date().toISOString().slice(0, 10);
    var pr = profileFrom(mb), W = weightsFor(pr);
    var list = items().filter(function (it) { return eligible(it, today); }).map(function (it) {
      var r = scoreItem(it, pr, W), nd = nudgeFor(it, saidIds || saidThemeIds(saidLoad()));
      if (nd.n > 0) { /* what she said can bring in an activation the tags alone would not */ r.score = Math.round((r.score + nd.n) * 10) / 10; r.said = nd; }
      return r; });
    list.sort(function (a, b) { return b.score - a.score || a.slug.localeCompare(b.slug); });
    return { weights: W, profile: pr, ranking: list };
  }
  // ---------- sequencing: a gentle path, not just the highest scores ----------
  var STAGE_FIT = function (w) { return w < 2 ? ["foundation", "recognize"] : w < 5 ? ["recognize", "transform"] : ["transform", "integrate", "reinforce"]; };
  function reasonFor(r, mb) {
    var S = MB() ? MB().SUBS : {};
    if (r.driver === "influence" && r.influence) {
      var f = (mb.influences || []).filter(function (x) { return x.key === r.influence.key; })[0];
      return "You shared that " + ((f && f.name) || "another part of your life") + " may be part of this too. This one gently supports that.";
    }
    if (r.said && r.P < 0.4 && r.T < 0.4 && r.I < 0.4) return "You mentioned " + r.said.why[0] + ". This one gently supports that.";
    if (r.driver === "pattern" && r.pattern) { var p = patById(r.pattern); return "You recognized “" + (p ? p.name : r.pattern) + "”. This one helps you ease that."; }
    if (r.driver === "support" && mb.support) return "Chosen to back up your main focus.";
    return "Chosen for what you came here for: " + (S[mb.primary] ? S[mb.primary].title : "your focus") + ".";
  }
  function backendReason(r) {
    return "score " + r.score + " = focus " + r.P + " · influence " + r.I + (r.influence ? " (" + r.influence.key + " " + r.influence.rating + "/4, " + r.influence.why + ")" : "") +
      " · pattern " + r.T + (r.pattern ? " (" + r.pattern + ")" : "") + (r.said ? " · +" + r.said.n + " from what she said (" + r.said.why.join(", ") + ")" : "") + "; driver " + r.driver;
  }
  // Dec 11 2026 (Rachael): Nervous System Expansion is recommended BEFORE Nervous System Recalibration whenever both are relevant.
  // "Relevant" = Recalibration is eligible for this member. Expansion then counts as eligible too, and Recalibration waits until Expansion is in the queue.
  var NSE = "nervous-system-expansion", NSR = "nervous-system-recalibration";
  function nseOrder(list) { // ranking view: Expansion sits just above Recalibration when both are relevant
    var ri = list.findIndex(function (r) { return r.slug === NSR; }), ei = list.findIndex(function (r) { return r.slug === NSE; });
    if (ri < 0 || ei < 0 || list[ri].score < CFG.minScore || ei < ri) return list;
    var e = list[ei]; list = list.slice(0, ei).concat(list.slice(ei + 1)); ri = list.findIndex(function (r) { return r.slug === NSR; });
    return list.slice(0, ri).concat([e], list.slice(ri));
  }
  // ---------- what members say in conversation (MOCK STAND-IN: no chat bot is connected) ----------
  // A "member said" line is matched to themes by keyword. A theme nudges activations that are tagged for it (+10 x strength, at most +16).
  // It only reorders recommendations. It never changes the Revolution, the main focus or the patterns.
  var SAID = [
    { id: "overthinking", label: "overthinking", re: /overthink|racing|can.?t stop thinking|mind (won.?t|is racing)|spiral|ruminat/i, subs: ["mental_clarity"], pats: ["cant_switch"] },
    { id: "sleep_rest", label: "sleep and rest", re: /sleep|insomnia|can.?t rest|wake up|rest\b|tired/i, subs: ["rest_restoration"], pats: ["cant_switch"] },
    { id: "exhausted", label: "low energy", re: /exhaust|drained|no energy|burn(ed|t)? ?out|depleted/i, subs: ["energy_vitality"], pats: ["shut_down", "push"] },
    { id: "anxious", label: "feeling on edge", re: /anxi|worr|panic|on edge|nervous|tense/i, subs: ["safety_stability", "emotional_wellbeing"], pats: ["brace"] },
    { id: "overwhelm", label: "overwhelm", re: /overwhelm|too much|stress|buried|can.?t keep up/i, subs: ["stress_overwhelm"], pats: ["over_resp"] },
    { id: "self_worth", label: "confidence and worth", re: /confiden|worth|not enough|hard on myself|inner critic|doubt myself|ashamed/i, subs: ["self_worth", "BI-05"], pats: ["self_crit"] },
    { id: "others_first", label: "putting others first", re: /everyone else|put(ting)? others|my needs|people.?pleas|guilty saying no/i, subs: ["self_worth"], pats: ["others_first"] },
    { id: "numb", label: "feeling disconnected", re: /numb|disconnect|flat|autopilot|not in my body/i, subs: ["embodiment_connection"], pats: ["numb"] },
    { id: "big_feelings", label: "big feelings", re: /angry|snap|cry|moody|emotional|mood swing|lash/i, subs: ["emotional_wellbeing"], pats: ["big_react"] },
    { id: "absorbing", label: "other people’s energy", re: /absorb|other people.?s (energy|mood)|empath|boundar|drained (by|around)/i, subs: ["EF-01", "EF-06"], pats: ["absorb"] },
    { id: "control", label: "carrying it all", re: /control|responsible for everything|all on me|do it all|carry (it|everything)/i, subs: ["control_responsibility"], pats: ["over_resp"] },
    { id: "money", label: "money", re: /money|income|bills|afford|financ|debt|pay(ing)? (for|rent)/i, subs: ["MR-01", "MR-04", "MR-02"], pats: [] },
    { id: "work", label: "work and visibility", re: /business|clients?|launch|visible|visibility|show up online|my work/i, subs: ["BI-01", "BI-06", "BI-05"], pats: [] },
    { id: "spirit", label: "Spirit and gifts", re: /intuition|spirit|my gifts|guides|psychic|channel/i, subs: ["SG-01", "SG-02", "SG-04"], pats: [] }
  ];
  function saidThemes(text) { var t = String(text || ""); return SAID.filter(function (x) { return x.re.test(t); }).map(function (x) { return x.id; }); }
  function saidLoad() { try { return JSON.parse(root.localStorage.getItem("mm_said") || "[]") || []; } catch (e) { return []; } }
  function saidThemeIds(list) { var o = []; (list || []).forEach(function (l) { (l.themes || []).forEach(function (t) { if (o.indexOf(t) < 0) o.push(t); }); }); return o; }
  function saidAdd(text) { var t = String(text || "").trim().slice(0, 300); if (!t) return saidLoad(); var l = saidLoad(); l.push({ at: new Date().toISOString(), text: t, themes: saidThemes(t) }); try { root.localStorage.setItem("mm_said", JSON.stringify(l)); } catch (e) {} return l; }
  function saidClear() { try { root.localStorage.removeItem("mm_said"); } catch (e) {} return []; }
  function nudgeFor(it, themeIds) {
    var n = 0, why = [];
    (themeIds || []).forEach(function (id) {
      var th = SAID.filter(function (x) { return x.id === id; })[0]; if (!th) return;
      var st = 0; th.subs.forEach(function (k) { st = Math.max(st, it.subs[k] || 0); }); th.pats.forEach(function (k) { st = Math.max(st, it.pats[k] || 0); });
      if (st >= 0.6) { n += 10 * st; why.push(th.label); }
    });
    return { n: Math.min(16, Math.round(n * 10) / 10), why: why };
  }
  // ---------- the three-phase arc ----------
  // Weeks 1-3 (tight): main focus and confirmed patterns only. One exception: an outside area rated 4 gets its one early slot, in week 2.
  // Weeks 4-8 (wider): outside influences and lighter tags. Rated 3 gets its week from week 4, rated 2 from week 5.
  // Weeks 9-12 (callbacks): re-offer the first four activations, in the same order. These are the only repeats; every other week is new.
  var FRESH = 8, CALLBACKS = 4, TIGHT = 3, FORCE_FROM = { 4: 1, 3: 3, 2: 4 };
  function weekDate(start, w) { var d = new Date(start + "T12:00:00"); d.setDate(d.getDate() + 7 * w); return d.toISOString().slice(0, 10); }
  function plan(mb, today, opts) { useEngine(mb);
    // Dec 11 2026 (m): safety net. A focus with no live activation in rf-activation-map.js gets no weekly queue; nothing is pulled in as a stand-in.
    if (mb && mb.activationsPending) return { weights: null, profile: profileFrom(mb), ranking: [], queue: [], pending: true, planned: mb.plannedActivations || [], saidSig: "", at: new Date().toISOString(), catalog: (root.RH_CATALOG || {}).version };
    if (Array.isArray(opts)) opts = { exclude: opts };
    opts = opts || {};
    today = today || new Date().toISOString().slice(0, 10);
    var saidIds = opts.said || saidThemeIds(saidLoad());
    var R = rank(mb, today, saidIds), exclude = opts.exclude || [], prior = (opts.prior || []).slice(0, FRESH);
    var pool = R.ranking.filter(function (r) { return r.score >= CFG.minWide && exclude.indexOf(r.slug) < 0; }), q = prior.slice(), served = {}; // lighter tags (score 8+) can join from week 4; weeks 1-3 need 20+
    var nsrIn = pool.some(function (r) { return r.slug === NSR; }), nse = R.ranking.filter(function (r) { return r.slug === NSE; })[0];
    if (nsrIn && nse && exclude.indexOf(NSE) < 0 && !pool.some(function (r) { return r.slug === NSE; })) pool.push(nse);
    prior.forEach(function (x) { var k = x.driver + ":" + (x.ikey || x.pat || ""); served[k] = (served[k] || 0) + 1; if (x.driver === "influence" && x.ikey) served["influence:" + x.ikey] = 1; });
    function ok(r, w) { // everything that must hold for a slug to take week w (0-based)
      if (q.some(function (x) { return x.slug === r.slug; })) return false; // never twice (outside the callback weeks)
      if (r.pre && bySlug(r.pre) && !q.some(function (x) { return x.slug === r.pre; })) return false; // comes after its prerequisite
      var it = bySlug(r.slug); if (it && it.seasonal && it.seasonUntil && weekDate(today, w) > it.seasonUntil) return false; // seasonal ones end on their date
      return true;
    }
    for (var w = q.length; w < FRESH && pool.length; w++) {
      var fit = STAGE_FIT(w), prev = q[q.length - 1], best = null, bestAdj = -1, tight = w < TIGHT, tops = q.map(function (x) { return x.top; });
      function consider(strict) {
        pool.forEach(function (r) {
          if (!ok(r, w)) return;
          if (w === 0 && (r.driver !== "primary" || r.P < 0.6) && !(r.slug === NSE && pool.some(function (x) { return x.slug === NSR && x.driver === "primary" && x.P >= 0.6; }))) return; // week one is always about the main focus
          if (tight && strict && !(r.P >= 0.4 || r.T >= 0.4)) return; // weeks 1-3: main focus and confirmed patterns only
          if (tight && r.score < CFG.minScore) return;
          var adj = r.score;
          if (r.stages.some(function (s) { return fit.indexOf(s) >= 0; })) adj += 8;
          var key = r.driver + ":" + (r.influence ? r.influence.key : r.pattern || "");
          if (prev && prev.driver === r.driver && r.driver !== "primary") adj -= 8; // spread influences and patterns out
          if (served[key] && r.driver !== "primary") adj -= 10 * served[key];
          if (prev && prev.driver !== "primary" && r.driver === "primary") adj += 6; // come back to the main focus regularly
          var tt = topTag(r.slug); if (q.slice(-2).some(function (x) { return x.top === tt; })) adj -= 6; // not two near-identical weeks in a row
          if (!tight && tops.indexOf(tt) < 0) adj += 4; // wider range later: favour a new kind of tag
          if (adj > bestAdj) { bestAdj = adj; best = r; }
        });
      }
      consider(true);
      if (!best && tight && w > 0) consider(false); // only if the tight list is genuinely empty: say so in the backend note
      var relaxed = !!best && tight && !(best.P >= 0.4 || best.T >= 0.4);
      // an outside area gets its own slot: rated 4 in week 2, rated 3 from week 4, rated 2 from week 5
      if (w > 0 && !best) { /* nothing to override */ }
      if (w > 0) R.profile.influences.slice().sort(function (a, b) { return b.rating - a.rating; }).forEach(function (f) {
        if (f.rating < 2 || served["influence:" + f.key] || (best && best.forced)) return;
        if (w < FORCE_FROM[f.rating]) return;
        var pick = null;
        pool.forEach(function (r) {
          var m = r.infAll[f.key]; if (!m || m.r < 0.5 || !ok(r, w)) return;
          if (!pick || m.r * 100 + r.score * 0.1 > pick.infAll[f.key].r * 100 + pick.score * 0.1) pick = r;
        });
        if (pick) best = Object.assign({}, pick, { driver: "influence", forced: true, influence: { key: f.key, rating: f.rating, why: pick.infAll[f.key].why } });
      });
      if (!best && w === 0) best = pool[0];
      // Expansion comes before Recalibration
      if (best && best.slug === NSR && !q.some(function (x) { return x.slug === NSE; })) {
        var nx = pool.filter(function (x) { return x.slug === NSE; })[0];
        if (nx) best = Object.assign({}, nx, { driver: best.driver, influence: best.influence, pattern: best.pattern, insteadOf: NSR });
      }
      if (!best) break;
      if (tight && !best.forced && best.driver === "influence") best = Object.assign({}, best, { driver: best.T > best.P ? "pattern" : "primary" }); // in weeks 1-3 it is here for the focus or a pattern, not an outside area
      var k2 = best.driver + ":" + (best.influence ? best.influence.key : best.pattern || "");
      served[k2] = (served[k2] || 0) + 1;
      Object.keys(best.infAll || {}).forEach(function (k) { if (best.infAll[k].r >= 0.75 && /^tag /.test(best.infAll[k].why)) served["influence:" + k] = served["influence:" + k] || 1; }); // a strong match counts as that area's week
      best._top = topTag(best.slug);
      q.push({ slug: best.slug, title: best.title, score: best.score, driver: best.driver, why: reasonFor(best, mb), backend: backendReason(best) + (relaxed ? "; tight list was empty, widened" : ""), week: w + 1, top: best._top,
        ikey: best.influence ? best.influence.key : "", pat: best.pattern || "", insteadOf: best.insteadOf || undefined, phase: w < TIGHT ? "tight" : "wide" });
    }
    var fresh = q.length, out = q.slice();
    for (var c = 0; c < CALLBACKS && c < fresh; c++) { // callback weeks: the same first four, same order
      var o = q[c], it = bySlug(o.slug);
      if (it && it.seasonal && it.seasonUntil && weekDate(today, FRESH + c) > it.seasonUntil) continue;
      out.push(Object.assign({}, o, { week: out.length + 1, callback: true, phase: "callback", why: "Coming back to this one. It often lands differently the second time.", backend: "callback of week " + (c + 1) }));
    }
    return { weights: R.weights, profile: R.profile, ranking: nseOrder(R.ranking), queue: out, saidSig: saidIds.join(","), at: new Date().toISOString(), catalog: (root.RH_CATALOG || {}).version };
  }
  // Rebuild the weeks that haven't been given yet (what she said changed). Weeks already given stay exactly as they were.
  function requeue(mb, delivered, joinDate) { useEngine(mb);
    delivered = delivered || [];
    if (mb && mb.activationsPending) return null;
    if (delivered.length >= FRESH) return null;
    var prior = delivered.map(function (d, i) { return { slug: d.slug, title: d.title, why: d.why, backend: d.backend, driver: d.driver || "primary", ikey: d.ikey || "", pat: d.pat || "", top: d.top || topTag(d.slug), week: i + 1, phase: d.phase }; });
    return plan(mb, joinDate, { prior: prior }).queue;
  }
  // ---------- weekly drip: one a week, in the member's own time zone ----------
  // Week n opens at 12:00 AM local time, exactly 7n days after the day they joined. A week that isn't done yet waits.
  function localMidnight(d) { var x = new Date(d); x.setHours(0, 0, 0, 0); return x; }
  function weekOf(joinedAt, now) { return Math.max(0, Math.floor((localMidnight(now) - localMidnight(joinedAt)) / (7 * DAY) + 1e-9)); }
  function nextUnlock(joinedAt, now) { var w = weekOf(joinedAt, now); var d = localMidnight(joinedAt); d.setDate(d.getDate() + 7 * (w + 1)); return d; }
  function drip(state, queue, realNow) { // state: { joinedAt, tz, offsetWeeks, delivered: [{slug, week, at, done}] }
    var now = new Date(+new Date(realNow || Date.now()) + (state.offsetWeeks || 0) * 7 * DAY), week = weekOf(state.joinedAt, now);
    state.delivered = state.delivered || [];
    while (state.delivered.length <= week) {
      var last = state.delivered[state.delivered.length - 1];
      if (last && !last.done) break; // missed weeks wait, nothing is skipped
      var nx = (state.queue || queue)[state.delivered.length]; // callbacks repeat on purpose, so this goes by position, not by "not given yet"
      if (!nx) break;
      state.delivered.push({ slug: nx.slug, title: nx.title, why: nx.why, backend: nx.backend, driver: nx.driver, ikey: nx.ikey, pat: nx.pat, top: nx.top, phase: nx.phase, callback: !!nx.callback, week: state.delivered.length + 1, unlockedWeek: week + 1, at: now.toISOString(), done: false });
    }
    var cur = state.delivered[state.delivered.length - 1] || null;
    return { now: now, week: week + 1, current: cur, waiting: !!(cur && !cur.done && state.delivered.length <= week), next: nextUnlock(state.joinedAt, now) };
  }
  // ---------- daily check-in hook (data contract only, Step 4) ----------
  // logs: [{ date: "YYYY-MM-DD", ratings: { indicatorId: 0-10 } }] (or the daily check-in's "answers" keyed by indicator id). Needs 5+ check-ins over the last 14 days before it says anything.
  function checkinSignal(logs, indicators, today) {
    today = today || new Date().toISOString().slice(0, 10);
    var since = new Date(new Date(today) - 14 * DAY).toISOString().slice(0, 10), recent = (logs || []).filter(function (l) { return l.date >= since && l.date <= today; });
    var out = { enough: recent.length >= 5, count: recent.length, trends: {} };
    if (!out.enough) return out;
    (indicators || []).forEach(function (id) {
      var v = recent.map(function (l) { var r = l.ratings || l.answers; return r && r[id]; }).filter(function (x) { return typeof x === "number"; });
      if (v.length < 5) return;
      var half = Math.floor(v.length / 2), a = avg(v.slice(0, half)), b = avg(v.slice(half));
      out.trends[id] = b - a <= -1.5 ? "dropping" : b - a >= 1.5 ? "rising" : "steady";
    });
    return out;
    function avg(x) { return x.reduce(function (s, y) { return s + y; }, 0) / x.length; }
  }
  // A steady drop on one indicator lifts activations that serve it (+5) the next time the queue is rebuilt. Never changes the Revolution itself.
  function applySignal(ranking, signal) {
    var drop = Object.keys((signal && signal.trends) || {}).filter(function (k) { return signal.trends[k] === "dropping"; });
    if (!drop.length) return ranking;
    return ranking.map(function (r) { var it = bySlug(r.slug), hit = it && itemIndicators(it).some(function (x) { return drop.indexOf(x) >= 0; }); return hit ? Object.assign({}, r, { score: r.score + 5, boostedBy: drop }) : r; })
      .sort(function (a, b) { return b.score - a.score; });
  }
  root.RH_RECO = { CFG: CFG, rank: function (mb, today) { var R = rank(mb, today); R.ranking = nseOrder(R.ranking); return R; }, requeue: requeue, said: { themes: saidThemes, load: saidLoad, add: saidAdd, clear: saidClear, ids: saidThemeIds, list: SAID }, plan: plan, drip: drip, weekOf: weekOf, nextUnlock: nextUnlock, profileFrom: profileFrom, checkinSignal: checkinSignal, applySignal: applySignal, itemIndicators: itemIndicators };
})(typeof window !== "undefined" ? window : globalThis);
