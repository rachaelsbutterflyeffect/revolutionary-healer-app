/* Daily Check-In v2 — 4 slides × 3 sliders (max 12), assessment slider design, unset sliders not recorded,
   conditional skip when the pattern did not appear. Mock-up only. */
(function (win, doc) {
  "use strict";
  var MM = win.MM, rec = MM.getRec();
  /* Dec 11 2026: personalize from the member's own saved Revolution (mm_app_results, the same source the My Revolution page uses),
     then the confirmed record. No finished assessment: point to "Start your revolution today." ?demo=1 keeps the sample. */
  var DEMO = /[?&]demo=1(&|$)/.test(win.location.search);
  var RESULTS = (function () { try { var r = JSON.parse(win.localStorage.getItem("mm_app_results") || "null"); return r && r.name ? r : null; } catch (e) { return null; } })();
  var SAMPLE = { status: "confirmed", confirmedAt: "example", revolution: { name: "Energy Sovereignty", category: "energy-frequency", patterns: ["Holding emotional boundaries"], indicators: [
    { id: "mine", label: "I know what’s mine and what isn’t", baseline: 40, checkIn: "Today, did you know what was yours and what wasn’t?" },
    { id: "no", label: "I say no without guilt", baseline: 30, checkIn: "Did you say no without guilt today?" },
    { id: "peace", label: "I feel peaceful inside", baseline: 45, checkIn: "How peaceful did you feel inside today?" }] } };
  var EMPTY = !DEMO && !RESULTS && !rec;
  if (DEMO) rec = SAMPLE;
  else if (RESULTS) rec = { status: "confirmed", confirmedAt: (rec && rec.confirmedAt) || RESULTS.at || "results", revolution: RESULTS };
  else if (!rec) rec = SAMPLE;
  var plan = win.MM_DAILY.getPlan(rec);
  var flow = doc.getElementById("mr-flow");
  var LOGS = "mm_daily_logs";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function loadLogs() { try { var l = JSON.parse(win.localStorage.getItem(LOGS) || "[]"); return Array.isArray(l) ? l : []; } catch (e) { return []; } }
  function saveLogs(l) { try { win.localStorage.setItem(LOGS, JSON.stringify(l)); } catch (e) {} }
  var today = MM.today();
  var logs = loadLogs();
  var existing = logs.filter(function (l) { return l.date === today; })[0] || null;

  // Session state: values are 0–10 numbers or undefined (unset). Unset is never saved as an answer.
  var S = { slide: 0, ans: {}, startedAt: Date.now() };
  if (existing) { S.ans = JSON.parse(JSON.stringify(existing.answers || {})); }
  try { var d = JSON.parse(win.localStorage.getItem("mm_daily_draft_" + today) || "null"); if (d && !existing) { S.ans = d.ans || {}; S.slide = d.slide || 0; S.startedAt = d.startedAt || S.startedAt; } } catch (e) {}
  function saveDraft() { try { win.localStorage.setItem("mm_daily_draft_" + today, JSON.stringify({ ans: S.ans, slide: S.slide, startedAt: S.startedAt })); } catch (e) {} }

  function isNum(v) { return typeof v === "number" && isFinite(v); }
  function patternAbsent() { return S.ans.pat_freq === 0; }

  function visibleSlides() {
    var out = [];
    plan.slides.forEach(function (sl, i) {
      if (sl.id === "response" && patternAbsent()) return; // skip the whole Response slide
      var qs = sl.qs.map(function (q) { return q; });
      if (sl.id === "pattern" && patternAbsent()) qs = qs.filter(function (q) { return q.id === "pat_freq"; }); // skip intensity + awareness
      out.push({ idx: i, slide: sl, qs: qs });
    });
    return out;
  }

  // Personal indicators: the initial assessment's 1–10 number row (same markup and CSS: mr-rates-10 / mr-rate / mr-rate-n).
  function tapHtml(q) {
    var v = S.ans[q.id], set = isNum(v);
    var h = '<div class="mr-rate dc6-tap' + (set ? " is-set" : "") + '" data-q="' + q.id + '"><p class="mr-rate-label">' + esc(q.q) + '</p><div class="mr-rate-row" role="radiogroup" aria-label="' + esc(q.q) + '">';
    for (var n = 1; n <= 10; n++) h += '<button type="button" class="mr-rate-n' + (set && v === n ? " on" : "") + '" role="radio" aria-checked="' + (set && v === n ? "true" : "false") + '" data-tap="' + q.id + '" data-n="' + n + '">' + n + "</button>";
    h += '</div><div class="mr-rate-ends" aria-hidden="true"><span>' + esc(q.lo) + '</span><span>' + esc(q.hi) + "</span></div></div>";
    return h;
  }
  function sliderHtml(q) {
    var v = S.ans[q.id], set = isNum(v);
    var h = '<div class="mr-slider' + (set ? " is-set" : " is-unset") + '" data-q="' + q.id + '">';
    h += '<span class="mr-slider-top"><span>' + esc(q.q) + "</span></span>";
    h += '<input type="range" min="0" max="10" step="1" value="' + (set ? v : 5) + '" data-slider="' + q.id + '" aria-label="' + esc(q.q) + '"' + (set ? ' aria-valuetext="' + v + ' out of 10"' : ' aria-valuetext="Not set yet"') + ">";
    h += '<div class="dc2-ends"><span>' + esc(q.lo) + '</span><span>' + esc(q.hi) + "</span></div>";
    return h + "</div>";
  }

  // One check-in a day: once today’s check-in is saved, show a calm "done for today" screen instead of the slides.
  function renderDone() {
    var h = '<div class="mr-top"><button type="button" class="mr-link mr-back" data-a="back">‹ My Revolution</button><span class="dc2-draft">Draft · for feedback</span></div>';
    h += '<div class="dc5-done"><span class="dc5-bfly" aria-hidden="true">' + BFLY + '</span><p class="dc5-done-t">You checked in today.<br>See you tomorrow</p>' +
      '<a class="mr-btn dc5-home" href="' + MM.href("home.html") + '">Back to My Revolution</a></div>';
    flow.className = "mr-screen-daily";
    flow.innerHTML = '<div class="mr-inner mr-enter">' + h + "</div>";
  }
  var BFLY = '<svg viewBox="0 0 32 32" width="56" height="56"><g stroke="#0A3B38" stroke-width="1.1" stroke-linejoin="round"><path d="M15 15.5C12.5 6.5 4 3.5 2.8 9.2 1.8 14 8.5 17 15 16.6Z" fill="#F7DC8A"/><path d="M17 15.5C19.5 6.5 28 3.5 29.2 9.2 30.2 14 23.5 17 17 16.6Z" fill="#F7DC8A"/><path d="M15 17.4C11.5 17.6 4.6 19.6 5.8 25.2 6.8 29.6 12.8 27.4 15 20.6Z" fill="#EDCB5E"/><path d="M17 17.4C20.5 17.6 27.4 19.6 26.2 25.2 25.2 29.6 19.2 27.4 17 20.6Z" fill="#EDCB5E"/></g><ellipse cx="16" cy="17.5" rx="1.5" ry="7" fill="#0A3B38"/></svg>';

  function render() {
    var ind = plan.slides.filter(function (sl) { return sl.id === "indicators"; })[0];
    var qs = ind ? ind.qs : [];
    var h = '<div class="mr-top"><button type="button" class="mr-link mr-back" data-a="back">‹ My Revolution</button><span class="dc2-draft">Draft · for feedback</span></div>';
    h += '<div class="mr-rates mr-rates-10 dc6-rates">' + qs.map(tapHtml).join("") + "</div>";
    h += '<div class="mr-actions"><button type="button" class="mr-btn" data-a="done">Done</button></div>';
    flow.className = "mr-screen-daily";
    flow.innerHTML = '<div class="mr-inner mr-enter">' + h + "</div>";
    flow.scrollTop = 0;
    saveDraft();
  }

  function markSet(input) {
    var id = input.getAttribute("data-slider");
    S.ans[id] = Number(input.value);
    var wrap = input.closest(".mr-slider");
    if (wrap) { wrap.classList.remove("is-unset", "is-unsure"); wrap.classList.add("is-set"); var nb = wrap.querySelector("[data-na]"); if (nb) { nb.classList.remove("on"); nb.setAttribute("aria-pressed", "false"); } }
    input.disabled = false; input.setAttribute("aria-valuetext", input.value + " out of 10");
    var b = flow.querySelector('[data-val="' + id + '"]'); if (b) b.textContent = input.value;
  }

  flow.addEventListener("click", function (e) {
    var t = e.target.closest && e.target.closest("[data-tap]"); if (!t) return;
    var id = t.getAttribute("data-tap");
    S.ans[id] = Number(t.getAttribute("data-n"));
    var wrap = t.closest(".dc6-tap");
    if (wrap) { wrap.classList.remove("is-unset"); wrap.classList.add("is-set"); wrap.querySelectorAll("[data-tap]").forEach(function (b) { var on = b === t; b.classList.toggle("on", on); b.setAttribute("aria-checked", on ? "true" : "false"); }); }
    saveDraft();
  });

  flow.addEventListener("input", function (e) {
    var t = e.target; if (!t.hasAttribute || !t.hasAttribute("data-slider")) return;
    var before = patternAbsent();
    markSet(t);
    if (t.getAttribute("data-slider") === "pat_freq" && before !== patternAbsent()) render(); else saveDraft();
  });
  // Tapping a slider without moving it (for example choosing 0, "Not at all") still counts as an answer.
  flow.addEventListener("pointerup", function (e) {
    var t = e.target; if (!t.hasAttribute || !t.hasAttribute("data-slider") || t.disabled) return;
    if (isNum(S.ans[t.getAttribute("data-slider")])) return;
    var before = patternAbsent();
    markSet(t);
    if (t.getAttribute("data-slider") === "pat_freq" && before !== patternAbsent()) render(); else saveDraft();
  });

  flow.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest("[data-a]"); if (!b) return;
    var a = b.getAttribute("data-a");
    if (a === "home") { win.location.href = MM.href("home.html"); return; }
    if (a === "back") { if (S.slide > 0) { S.slide--; render(); } else { win.location.href = MM.href("home.html"); } return; }
    if (a === "next") { S.slide++; render(); return; }
    if (a === "done") { finish(); }
  });

  // Dec 11 2026: small, quick "Daily check-in complete" celebration (~1.5s), then straight back to the dashboard. Tap to skip.
  var BFLY_LINE = '<svg class="dc7-bfly" viewBox="0 0 200 200" aria-hidden="true" focusable="false"><defs><radialGradient id="dcGlow"><stop offset="0" stop-color="#F6E2AE" stop-opacity=".5"/><stop offset=".55" stop-color="#D2B475" stop-opacity=".13"/><stop offset="1" stop-color="#D2B475" stop-opacity="0"/></radialGradient><linearGradient id="dcGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F8E7B8"/><stop offset=".5" stop-color="#D9BA78"/><stop offset="1" stop-color="#B8935A"/></linearGradient></defs><circle class="wl-glow" cx="100" cy="100" r="98" fill="url(#dcGlow)"/><circle class="wl-l wl-ring" cx="100" cy="100" r="92" pathLength="1"/><g class="wl-wing wl-wing-l"><path class="wl-l wl-fill wl-g1" pathLength="1" d="M97 88 C84 64 52 34 30 36 C12 38 8 62 20 80 C30 95 62 100 97 96"/><path class="wl-l wl-fill wl-g1" pathLength="1" d="M97 100 C76 100 36 104 28 124 C22 142 36 164 54 160 C74 156 90 132 97 110"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 90 C80 76 58 62 36 48"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 92 C76 84 50 76 24 70"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 95 C78 94 52 94 28 88"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M70 84 C66 72 64 60 64 48"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M50 90 C46 82 44 72 44 62"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 102 C80 112 62 126 44 146"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M97 101 C76 108 54 112 34 118"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M66 122 C60 130 56 140 54 150"/><path class="wl-l wl-ant wl-g3" pathLength="1" d="M98 72 C94 58 86 46 74 38"/><circle class="wl-dot" cx="30" cy="36" r="2.6"/><circle class="wl-dot" cx="20" cy="80" r="2.0"/><circle class="wl-dot" cx="28" cy="124" r="2.0"/><circle class="wl-dot" cx="54" cy="160" r="2.4"/><circle class="wl-dot" cx="36" cy="48" r="1.6"/><circle class="wl-dot" cx="24" cy="70" r="1.6"/><circle class="wl-dot" cx="44" cy="146" r="1.6"/><circle class="wl-dot" cx="74" cy="38" r="2.2"/></g><g class="wl-wing wl-wing-r"><path class="wl-l wl-fill wl-g1" pathLength="1" d="M 103 88 C 116 64 148 34 170 36 C 188 38 192 62 180 80 C 170 95 138 100 103 96"/><path class="wl-l wl-fill wl-g1" pathLength="1" d="M 103 100 C 124 100 164 104 172 124 C 178 142 164 164 146 160 C 126 156 110 132 103 110"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 90 C 120 76 142 62 164 48"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 92 C 124 84 150 76 176 70"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 95 C 122 94 148 94 172 88"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 130 84 C 134 72 136 60 136 48"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 150 90 C 154 82 156 72 156 62"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 102 C 120 112 138 126 156 146"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 103 101 C 124 108 146 112 166 118"/><path class="wl-l wl-vein wl-g2" pathLength="1" d="M 134 122 C 140 130 144 140 146 150"/><path class="wl-l wl-ant wl-g3" pathLength="1" d="M 102 72 C 106 58 114 46 126 38"/><circle class="wl-dot" cx="170" cy="36" r="2.6"/><circle class="wl-dot" cx="180" cy="80" r="2.0"/><circle class="wl-dot" cx="172" cy="124" r="2.0"/><circle class="wl-dot" cx="146" cy="160" r="2.4"/><circle class="wl-dot" cx="164" cy="48" r="1.6"/><circle class="wl-dot" cx="176" cy="70" r="1.6"/><circle class="wl-dot" cx="156" cy="146" r="1.6"/><circle class="wl-dot" cx="126" cy="38" r="2.2"/></g><path class="wl-body" d="M100 72 C104 80 104 112 100 134 C96 112 96 80 100 72 Z"/><circle class="wl-head" cx="100" cy="70" r="3.2"/><path class="wl-star" d="M100,80 C102,96 106,100 122,102 C106,104 102,108 100,124 C98,108 94,104 78,102 C94,100 98,96 100,80 Z"/><circle class="wl-core" cx="100" cy="102" r="2.2"/></svg>';
  function celebrate() {
    var reduce = false; try { reduce = win.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (e) {}
    var ov = doc.createElement("div");
    ov.className = "dc7-cele" + (reduce ? " dc7-fade" : "");
    ov.setAttribute("role", "status"); ov.setAttribute("aria-live", "polite"); ov.setAttribute("data-view", "checkin-celebrate");
    var sparks = "";
    for (var i = 0; i < 7; i++) {
      var ang = (i / 7) * Math.PI * 2 + 0.4, dist = 46 + (i % 3) * 12;
      sparks += '<i style="--x:' + Math.round(Math.cos(ang) * dist) + 'px;--y:' + Math.round(Math.sin(ang) * dist - 10) + 'px;--sd:' + (0.15 + i * 0.07).toFixed(2) + 's"></i>';
    }
    ov.innerHTML = '<div class="dc7-in"><div class="dc7-art"><span class="dc7-glow" aria-hidden="true"></span>' + BFLY_LINE + '<span class="dc7-sparks" aria-hidden="true">' + sparks + '</span></div>' +
      '<p class="dc7-txt">Daily check-in complete ✓</p></div>';
    doc.body.appendChild(ov);
    var closed = false;
    function close() { if (closed) return; closed = true; win.location.href = MM.href("home.html") + "#/dashboard"; }
    ov.addEventListener("click", close);
    win.setTimeout(close, reduce ? 1000 : 1500);
  }

  // Build the saved record: only answered sliders are stored. Skipped / N/A are stored as "na", never 0.
  function finish() {
    var out = {}, absent = patternAbsent();
    plan.slides.forEach(function (sl) {
      sl.qs.forEach(function (q) {
        var v = S.ans[q.id];
        if (absent && (q.id === "pat_int" || q.id === "pat_aware" || sl.id === "response")) return; // skipped, left unanswered
        if (isNum(v)) out[q.id] = v;
      });
    });
    var entry = { date: today, answers: out, patternAbsent: absent, seconds: Math.round((Date.now() - S.startedAt) / 1000), completedAt: new Date().toISOString(), planV: plan.v };
    logs = loadLogs().filter(function (l) { return l.date !== today; });
    logs.push(entry); logs.sort(function (a, b) { return a.date < b.date ? -1 : 1; });
    saveLogs(logs);
    try { win.localStorage.removeItem("mm_daily_draft_" + today); win.localStorage.removeItem("mm_daily"); } catch (e) {}
    try { if (win.MYREV_LIVE) win.MYREV_LIVE.track("checkin_complete"); } catch (e) {}
    celebrate();
  }

  // Mini progress report for today: each indicator's answer today next to its starting point. Real numbers only.
  function startOf(q) {
    if (q.baseline == null) return null;
    var b = Number(q.baseline); if (!isFinite(b)) return null;
    return b > 10 ? Math.round(b / 10) : b;
  }
  function renderReport(entry) {
    var ind = plan.slides.filter(function (sl) { return sl.id === "indicators"; })[0];
    var h = '<div class="mr-top"><button type="button" class="mr-link mr-back" data-a="home">‹ My Revolution</button><span class="dc2-draft">Draft · for feedback</span></div>';
    h += '<div class="dc6-rep" data-view="mini-report"><p class="dc6-rep-k">Your check-in today</p>';
    (ind ? ind.qs : []).forEach(function (q) {
      var v = entry && entry.answers ? entry.answers[q.id] : undefined, st = startOf(q);
      h += '<div class="dc6-row"><p class="dc6-name">' + esc(q.name || q.q) + '</p><p class="dc6-vals">';
      h += '<span><small>Starting point</small><b>' + (st == null ? "—" : st + "/10") + '</b></span>';
      h += '<span><small>Today</small><b>' + (isNum(v) ? v + "/10" : "Not answered") + '</b></span>';
      h += "</p></div>";
    });
    h += '<p class="dc6-rep-end">You checked in today. See you tomorrow.</p>';
    h += '<a class="mr-btn dc5-home" href="' + MM.href("home.html") + '">Back to My Revolution</a></div>';
    flow.className = "mr-screen-daily";
    flow.innerHTML = '<div class="mr-inner mr-enter">' + h + "</div>";
    win.scrollTo(0, 0);
  }
  function renderEmpty() {
    var h = '<div class="mr-top"><span></span><span class="dc2-draft">Draft · for feedback</span></div>';
    h += '<div class="mm-empty dc6-empty" data-view="daily-empty"><p class="dc6-rep-k">My Revolution</p>' +
      '<a class="mm-empty-btn" href="index.html?v=' + (MM.V || "") + '#assessment" data-t="daily-empty-start">Start your revolution today.</a></div>';
    flow.className = "mr-screen-daily";
    flow.innerHTML = '<div class="mr-inner mr-enter">' + h + "</div>";
  }

  // Dec 11 2026: the mini report screen is removed. If today is already checked in, go straight back to the dashboard.
  if (EMPTY) renderEmpty(); else if (existing) { win.location.replace(MM.href("home.html") + "#/dashboard"); } else render();
})(window, document);
