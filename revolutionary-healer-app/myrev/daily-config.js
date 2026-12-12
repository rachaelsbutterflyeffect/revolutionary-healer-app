/* Daily Check-In (v2) — personalized question set, built ONCE when the Revolution is confirmed and then frozen.
   Question wording and slider endpoints follow Rachael's Daily Check-In build spec (Dec 7 2026). Mock-up only. */
(function (win) {
  "use strict";

  // Slide 2 / 3: pattern phrases for the 12 "may be connected" patterns the assessment can save.
  var PATTERN_PHRASE = {
    "Being seen feels risky": "fear of being seen",
    "Doubting yourself": "doubting yourself",
    "Fear of judgment": "fear of judgment",
    "Letting others support you": "struggling to accept help",
    "Money worries in the background": "money worries",
    "Feeling you deserve good things": "feeling undeserving",
    "Holding emotional boundaries": "losing your boundaries",
    "Running low on energy": "running low on energy",
    "Trusting your inner knowing": "doubting yourself inside",
    "A busy, worried mind": "a busy mind",
    "Not enough real rest": "needing more rest",
    "Stress held in your body": "stress in your body"
  };

  // Slide 4: starting / desired endpoints for each assessment indicator (keyed by assessment indicator id).
  // Endpoints from the spec's examples are used where one fits; the rest are my additions, marked NEW in the report.
  var IND_ENDS = {
    "mind-body:sleep": ["Hard", "Easy"],
    "mind-body:shoulders": ["Tense", "Soft"],
    "mind-body:respond": ["Reacted fast", "Paused first"],
    "mind-body:wake": ["Drained", "Energized"],
    "mind-body:home": ["Disconnected", "At home"],
    "spiritual-gifts:act": ["Held back", "Acted on it"],
    "spiritual-gifts:share": ["Kept it in", "Shared freely"],
    "spiritual-gifts:clear": ["Far away", "Very connected"],
    "spiritual-gifts:self": ["Asked others", "Trusted myself"],
    "spiritual-gifts:clients": ["Held back", "Used freely"],
    "money-receiving:thanks": ["Braced", "Let it in"],
    "money-receiving:calm": ["Tight", "Calm"],
    "money-receiving:charge": ["Doubtful", "Confident"],
    "money-receiving:help": ["Guilty", "At ease"],
    "money-receiving:spend": ["Guilty", "At ease"],
    "business-impact:show": ["Holding back", "Openly seen"],
    "business-impact:find": ["Closed off", "Open"],
    "business-impact:talk": ["Uncertain", "Confident"],
    "business-impact:steady": ["Unsteady", "Steady"],
    "business-impact:reach": ["Holding back", "Openly seen"],
    "energy-frequency:mine": ["Pulled in", "Safe in myself"],
    "energy-frequency:room": ["Drained", "Still me"],
    "energy-frequency:no": ["Guilty", "At ease"],
    "energy-frequency:steady": ["Easily shaken", "Steady"],
    "energy-frequency:peace": ["Heavy", "Peaceful"]
  };

  var IND_Q = {
    "mind-body:sleep": "How easy was it to fall asleep?",
    "mind-body:shoulders": "Did your shoulders feel soft today?",
    "mind-body:respond": "Did you pause before reacting today?",
    "mind-body:wake": "How was your energy this morning?",
    "mind-body:home": "Did you feel at home in your body?",
    "spiritual-gifts:act": "Did you act on what you sensed today?",
    "spiritual-gifts:share": "Did you share what you received today?",
    "spiritual-gifts:clear": "How clear did your connection feel?",
    "spiritual-gifts:self": "Did you trust yourself first today?",
    "spiritual-gifts:clients": "Did you use your gifts today?",
    "money-receiving:thanks": "Did you let good things in today?",
    "money-receiving:calm": "How calm did money feel?",
    "money-receiving:charge": "Did you stand by your worth today?",
    "money-receiving:help": "Did you accept help easily today?",
    "money-receiving:spend": "Did you spend on yourself with ease?",
    "business-impact:show": "Did you show up easily today?",
    "business-impact:find": "Did you feel open to new people today?",
    "business-impact:talk": "Did talking about your offer feel easy?",
    "business-impact:steady": "How steady did your income feel?",
    "business-impact:reach": "Did you let your work be seen today?",
    "energy-frequency:mine": "Did you know what was yours today?",
    "energy-frequency:room": "Did you stay yourself around others?",
    "energy-frequency:no": "Did you say no without guilt today?",
    "energy-frequency:steady": "How steady was your energy?",
    "energy-frequency:peace": "How peaceful did you feel inside?"
  };

  function lcFirst(s) { s = String(s || "").trim().replace(/[.?!]+$/, ""); return s ? s.charAt(0).toLowerCase() + s.slice(1) : ""; }
  function patternPhrase(rev) {
    var p = (rev && rev.patterns && rev.patterns[0]) || "";
    if (!p) return "";
    return PATTERN_PHRASE[p] || lcFirst(p);
  }
  function endsFor(cat, ind) {
    var k = cat + ":" + (ind.id || "");
    return IND_ENDS[k] || ["Not yet", "Fully"];
  }

  // Build the frozen plan from a confirmed Revolution.
  function buildPlan(rec) {
    var rev = (rec && rec.revolution) || {}, cat = rev.category || "";
    var phrase = patternPhrase(rev);
    var slide2, slide3;
    if (phrase) {
      slide2 = [
        { id: "pat_freq", q: "How often did " + phrase + " come up?", lo: "Not at all", hi: "All day" },
        { id: "pat_int", q: "How strong did it feel?", lo: "Barely there", hi: "Very strong" },
        { id: "pat_aware", q: "Did you notice it right away?", lo: "Missed it", hi: "Noticed it" }
      ];
      slide3 = [
        { id: "res_int", q: "Could you stop it?", lo: "Stayed in it", hi: "Stopped it"},
        { id: "res_resp", q: "What did you do when it came up?", lo: "Reacted fast", hi: "Chose differently"},
        { id: "res_rec", q: "How quickly did you feel okay again?", lo: "Slowly", hi: "Quickly"}
      ];
    } else {
      // Spec's generic wording, used when the assessment saved no patterns.
      slide2 = [
        { id: "pat_freq", q: "How often did old habits come up?", lo: "Not at all", hi: "All day" },
        { id: "pat_int", q: "How strong did they feel?", lo: "Barely there", hi: "Very strong" },
        { id: "pat_aware", q: "Did you notice them right away?", lo: "Missed it", hi: "Noticed it" }
      ];
      slide3 = [
        { id: "res_int", q: "Could you stop them?", lo: "Stayed in it", hi: "Stopped it"},
        { id: "res_resp", q: "What did you do when they came up?", lo: "Reacted fast", hi: "Chose differently"},
        { id: "res_rec", q: "How quickly did you feel okay again?", lo: "Slowly", hi: "Quickly"}
      ];
    }
    var inds = (rev.indicators || []).slice(0, 3).map(function (ind, i) {
      var e = endsFor(cat, ind);
      return { id: "ind" + i, name: ind.label, q: ind.checkIn || IND_Q[cat + ":" + (ind.id || "")] || ("Today, how true was this for you: " + ind.label + "?"), lo: e[0], hi: e[1],
        baseline: ind.unsure ? null : (ind.baseline == null ? null : ind.baseline) };
    });
    inds.forEach(function (q, i) { var ind = (rev.indicators || [])[i] || {}; if (ind.low) q.lo = ind.low; if (ind.high) q.hi = ind.high; });
    return {
      v: 6, revKey: keyFor(rec), patternLabel: (rev.patterns && rev.patterns[0]) || "", patternPhrase: phrase,
      slides: [
        { id: "indicators", title: "Personal Indicators", qs: inds },
        /* Kept in the plan for the report and older logs, but no longer shown in the daily check-in (trimmed Dec 11 2026). */
        { id: "state", title: "Current State", qs: [
          { id: "body", q: "How does your body feel today?", lo: "Tense", hi: "At ease" },
          { id: "mind", q: "How does your mind feel today?", lo: "Busy", hi: "Clear" },
          { id: "emo", q: "How are you feeling in your heart today?", lo: "Heavy", hi: "Peaceful" }
        ] },
        { id: "pattern", title: "Pattern Recognition", qs: slide2 },
        { id: "response", title: "Response", qs: slide3 }
      ]
    };
  }
  function keyFor(rec) { return rec ? String(rec.confirmedAt || "") + "|" + String((rec.revolution && rec.revolution.name) || "") : "example"; }

  // Frozen: reuse the stored plan while it belongs to the same confirmed Revolution.
  function getPlan(rec) {
    var key = "mm_daily_plan", stored = null;
    try { stored = JSON.parse(win.localStorage.getItem(key) || "null"); } catch (e) {}
    if (stored && stored.v === 6 && stored.revKey === keyFor(rec)) return stored;
    var plan = buildPlan(rec);
    try { win.localStorage.setItem(key, JSON.stringify(plan)); } catch (e) {}
    return plan;
  }

  win.MM_DAILY = { getPlan: getPlan, buildPlan: buildPlan };
})(window);
