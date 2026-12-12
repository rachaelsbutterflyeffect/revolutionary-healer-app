/* My Revolution: hidden subcategory layer (Dec 9 2026, approved Path Subcategories list).
   Dec 11 2026 (m): Money & Receiving, Business & Impact and Energy & Frequency now use Rachael's six subcategories each (MR-01..06, BI-01..06, EF-01..06),
   and every path has its own full engine, so this chip map is only a fallback. Old codes in the chip map were moved to the closest new code.
   Codes (MB-01 …) and internal names are never shown to members. Layered on the existing 19 theme tags.
   Chips (question id + chip id, optionally per path for per-path option lists) map many-to-one to subcategory codes with weights (2 strong, 1 hint). */
(function (root) {
  "use strict";
  var PATHS = {
    "mind-body": "Mind & Body", "spiritual-gifts": "Spiritual Gifts", "money-receiving": "Money & Receiving",
    "business-impact": "Business & Impact", "energy-frequency": "Energy & Frequency"
  };
  // theme tag -> subcategory code (the bridge from the existing 19 themes). Used as a light fallback signal.
  var THEME_TO_SUB = {
    rest: "MB-01", body: "MB-02", calm: "MB-03",
    intuition: "SG-02",
    receiving: "MR-02", worth: "MR-04", money: "MR-01",
    visibility: "BI-01", judgment: "BI-01", clients: "BI-07", purpose: "BI-04",
    boundaries: "EF-01", drained: "EF-02"
  };
  var SUBS = [
    // Mind & Body
    { code: "MB-01", path: "mind-body", name: "Rest and slow down", title: "Rested and Restored", checkIn: "Did you let yourself rest today?", activations: [["Slowing the Mind", "slowing-the-mind"]] },
    { code: "MB-02", path: "mind-body", name: "Feeling safe in your body", title: "Safe in Your Body", checkIn: "Did your body feel safe and at ease today?", activations: [["Embodiment Activation", "embodiment-activation"]] },
    { code: "MB-03", path: "mind-body", name: "A quieter mind", title: "A Calm, Clear Mind", checkIn: "How quiet did your mind feel today?", activations: [["Slowing the Mind", "slowing-the-mind"]] },
    { code: "MB-04", path: "mind-body", name: "Easing worry and anxious feelings", title: "Steady and At Ease", checkIn: "How steady did you feel when worry came up today?", activations: [["Lifting Emotional Anxiety", "lifting-emotional-anxiety"]] },
    { code: "MB-05", path: "mind-body", name: "Taking care of you again", title: "Back to Taking Care of You", checkIn: "Did you make time for yourself today?", activations: [["Embodiment Activation", "embodiment-activation"]] },
    { code: "MB-06", path: "mind-body", name: "Being gentle with yourself", title: "Gentle With Yourself", checkIn: "Were you gentle with yourself today?", activations: [["Embodiment Activation", "embodiment-activation"]] },
    // Spiritual Gifts (Dec 11 2026 h: Rachael's six, replacing the older five)
    { code: "SG-01", path: "spiritual-gifts", name: "Activating Spiritual Gifts", title: "Your Gifts, Open and Growing", checkIn: "Did you feel your gifts open up today?", activations: [["Activating Your Gifts Activation", "activating-your-gifts"], ["Third Eye Activation", "third-eye-activation"]] },
    { code: "SG-02", path: "spiritual-gifts", name: "Trusting Your Spiritual Gifts", title: "Trusting What You Know", checkIn: "Did you trust what you sensed today?", activations: [["Intuition Activation", "intuition-activation"], ["Removing the Frequency of Doubt", "gap-method-wayshower"]] },
    { code: "SG-03", path: "spiritual-gifts", name: "Discernment & Sovereignty", title: "Sure of Your Own Voice", checkIn: "Did you know which guidance was yours today?", activations: [["Protection & Shielding Activation", "protection-shielding"], ["Clearing Activation", "clearing-activation"]] },
    { code: "SG-04", path: "spiritual-gifts", name: "Strengthening Your Connection to God", title: "Close to God Again", checkIn: "Did you feel close to God or Spirit today?", activations: [["Activating Your Channel To Spirit Activation", "activating-your-channel-to-spirit"], ["Light Frequency Activation: Increase your Light and Shine Like the Sun!", "light-frequency-activation"]] },
    { code: "SG-05", path: "spiritual-gifts", name: "Remembering Your Soul’s Purpose", title: "Remembering Why You’re Here", checkIn: "How clear did your purpose feel today?", activations: [["Remembrance Activation", "remembrance-activation"], ["Creator Within Activation", "creator-within-activation"]] },
    { code: "SG-06", path: "spiritual-gifts", name: "Spiritual Integration & Expression", title: "Living Your Gifts Every Day", checkIn: "Did your gifts feel like part of your day today?", activations: [["Creator Within Activation", "creator-within-activation"], ["Clairvoyance Activation", "clairvoyance-activation"]] },
    // Money & Receiving (Dec 11 2026 m: Rachael's six. Fallback only; the engine uses rf-activation-map.js)
    { code: "MR-01", path: "money-receiving", name: "Financial Safety", title: "Safe Around Money", checkIn: "How calm did you feel around money today?", activations: [["More Than Enough Activation", "more-than-enough-activation"], ["Nervous System Expansion", "nervous-system-expansion"]] },
    { code: "MR-02", path: "money-receiving", name: "Receiving Without Earning", title: "Letting Good Things In", checkIn: "Did you let yourself receive something today?", activations: [["Prosperity Flow Activation", "prosperity-flow-activation"], ["Worthiness", "worthiness"]] },
    { code: "MR-03", path: "money-receiving", name: "Breaking Your Financial Ceiling", title: "Room for More", checkIn: "Did more feel possible for you today?", activations: [["Success Code Activation", "gap-method-expander"], ["Million Dollar Blueprint Activation", "million-dollar-blueprint-activation"]] },
    { code: "MR-04", path: "money-receiving", name: "Financial Self-Worth", title: "Knowing Your Worth", checkIn: "Did you feel worth it today?", activations: [["Worthiness", "worthiness"], ["Power Activation", "power-activation"]] },
    { code: "MR-05", path: "money-receiving", name: "Trusting Your Financial Future", title: "Trusting What’s Ahead", checkIn: "Did you trust you’d be taken care of today?", activations: [["Creator Within Activation", "creator-within-activation"], ["Timeline Collapse Activation", "timeline-collapse-activation"]] },
    { code: "MR-06", path: "money-receiving", name: "Receiving & Holding Wealth", title: "Keeping What Comes In", checkIn: "Did money get to stay with you today?", activations: [["Wealth Frequency Activation", "wealth-frequency-activation"], ["More Than Enough Activation", "more-than-enough-activation"]] },
    // Business & Impact (Dec 11 2026 m: Rachael's six. Fallback only; the engine uses rf-activation-map.js)
    { code: "BI-01", path: "business-impact", name: "Safety in Being Seen", title: "Safe to Be Seen", checkIn: "Did you let yourself be seen today?", activations: [["Visibility Activation", "visibility-activation"], ["Expansion Activation: Become Visible & Seen As You Expand Your Light", "gap-method-leader"]] },
    { code: "BI-02", path: "business-impact", name: "Trusting Your Business Decisions", title: "Sure of Your Next Move", checkIn: "Did you trust your business choices today?", activations: [["Confidence Activation", "confidence-activation"], ["Alignment Activation", "alignment-activation"]] },
    { code: "BI-03", path: "business-impact", name: "Capacity for Success", title: "Room to Grow", checkIn: "Did you feel you had room for more today?", activations: [["Million Dollar Blueprint Activation", "million-dollar-blueprint-activation"], ["Freedom Timeline Activation", "gap-method-creator"]] },
    { code: "BI-04", path: "business-impact", name: "Soul-Led Business & Alignment", title: "A Business That Feels Like You", checkIn: "Did your work feel true to you today?", activations: [["Emerging Your Soul Into Your Business Activation", "emerging-your-soul-into-your-business"], ["Impact Vibe Booster", "impact-vibe-booster"]] },
    { code: "BI-05", path: "business-impact", name: "Leadership & Authority", title: "Leading With Confidence", checkIn: "Did you step up as the leader today?", activations: [["Leadership Recode Activation", "leadership-recode-activation"], ["Throat Chakra Activation", "throat-chakra-activation"]] },
    { code: "BI-06", path: "business-impact", name: "Business Momentum & Growth", title: "Moving Forward Again", checkIn: "Did you move your business forward today?", activations: [["Creator Within Activation", "creator-within-activation"], ["Crystal Business Activation", "crystal-business-activation"]] },
    { code: "BI-07", path: "business-impact", name: "Getting Clients & Sales", title: "Sales That Feel Natural", checkIn: "Did you talk about your offer today?", activations: [["Magnetic Field Activation", "magnetic-field-activation"], ["Confidence Activation", "confidence-activation"]] },
    { code: "BI-08", path: "business-impact", name: "Money & Pricing", title: "Priced With Confidence", checkIn: "Did you say your price steadily today?", activations: [["Wealth Frequency Activation", "wealth-frequency-activation"], ["Worthiness", "worthiness"]] },
    // Energy & Frequency (Dec 11 2026 m: Rachael's six. Fallback only; the engine uses rf-activation-map.js)
    { code: "EF-01", path: "energy-frequency", name: "Energetic Boundaries", title: "Your Energy, Your Own", checkIn: "Did you say no today without guilt?", activations: [["Protection & Shielding Activation", "protection-shielding"], ["Clearing Activation", "clearing-activation"]] },
    { code: "EF-02", path: "energy-frequency", name: "Calling Your Energy Back", title: "Your Energy, Back With You", checkIn: "Did you feel full of your own energy today?", activations: [["Embodiment Activation", "embodiment-activation"], ["Power Activation", "power-activation"]] },
    { code: "EF-03", path: "energy-frequency", name: "Divine Alignment", title: "Back in the Flow", checkIn: "Did you feel in the flow today?", activations: [["Timeline Collapse Activation", "timeline-collapse-activation"], ["Light Frequency Activation: Increase your Light and Shine Like the Sun!", "light-frequency-activation"]] },
    { code: "EF-04", path: "energy-frequency", name: "Grounding & Energetic Stability", title: "Grounded and Steady", checkIn: "How grounded did you feel today?", activations: [["Grounding Activation", "grounding"], ["10 Min Earth Star Activation", "10-min-earth-star-activation"]] },
    { code: "EF-05", path: "energy-frequency", name: "Energetic Clearing & Release", title: "Light and Clear", checkIn: "How light did your energy feel today?", activations: [["Clearing Activation", "clearing-activation"], ["Pink Cloud Activation", "pink-cloud-activation"]] },
    { code: "EF-06", path: "energy-frequency", name: "Energetic Sensitivity & Management", title: "Sensitive and Strong", checkIn: "How well did you bounce back after being around people today?", activations: [["Sacred Bowl Activation", "sacred-bowl-activation"], ["Protection & Shielding Activation", "protection-shielding"]] }
  ];
  var DEFAULT_SUB = { "mind-body": "MB-01", "spiritual-gifts": "SG-01", "money-receiving": "MR-01", "business-impact": "BI-01", "energy-frequency": "EF-01" };

  // Chip map. Key: "question:chip" or "question:path:chip" for option lists that differ per path. Value: [[code, weight], …]
  var MAP = {
    // Mind & Body discovery
    "mb_struggle:exhausted": [["MB-01", 2]],
    "mb_struggle:mind": [["MB-03", 2], ["MB-04", 1]],
    "mb_struggle:tension": [["MB-02", 2]],
    "mb_struggle:prioritize": [["MB-05", 2]],
    "mb_struggle:not_myself": [["MB-06", 1], ["MB-04", 1]],
    "mb_more:rested": [["MB-01", 2]],
    "mb_more:body_connected": [["MB-02", 2]],
    "mb_more:quiet_mind": [["MB-03", 2]],
    "mb_more:present": [["MB-06", 1], ["MB-01", 1]],
    "mb_more:time_self": [["MB-05", 2]],
    "mb_obstacles:others_first": [["MB-05", 1]],
    "mb_obstacles:too_tired": [["MB-01", 1]],
    // Older per-path lists: what do you want to change most
    "s1_change:mind-body:racing": [["MB-03", 2]],
    "s1_change:mind-body:wired": [["MB-02", 2], ["MB-04", 1]],
    "s1_change:mind-body:tired": [["MB-01", 2]],
    "s1_change:mind-body:overwhelm": [["MB-04", 2]],
    "s1_change:mind-body:home": [["MB-02", 2]],
    "s1_change:spiritual-gifts:doubt": [["SG-02", 2]],
    "s1_change:spiritual-gifts:connection": [["SG-04", 2], ["SG-03", 1]],
    "s1_change:spiritual-gifts:share": [["SG-06", 1], ["BI-01", 1]],
    "s1_change:spiritual-gifts:unknown": [["SG-01", 2], ["SG-05", 1]],
    "s1_change:spiritual-gifts:clients": [["SG-06", 2]],
    "s1_change:money-receiving:slips": [["MR-01", 2]],
    "s1_change:money-receiving:guilt": [["MR-02", 2]],
    "s1_change:money-receiving:undercharge": [["MR-04", 2]],
    "s1_change:money-receiving:worry": [["MR-01", 2], ["MR-06", 1]],
    "s1_change:money-receiving:help": [["MR-02", 2]],
    "s1_change:business-impact:visible": [["BI-01", 2]],
    "s1_change:business-impact:aligned": [["BI-06", 2]],
    "s1_change:business-impact:hide": [["BI-01", 2]],
    "s1_change:business-impact:reach": [["BI-06", 2]],
    "s1_change:business-impact:offer": [["BI-04", 1], ["BI-06", 1]],
    "s1_change:energy-frequency:soak": [["EF-01", 2]],
    "s1_change:energy-frequency:drained": [["EF-01", 1], ["EF-05", 1]],
    "s1_change:energy-frequency:lose": [["EF-01", 2]],
    "s1_change:energy-frequency:mine": [["EF-01", 2], ["EF-05", 1]],
    "s1_change:energy-frequency:drops": [["EF-05", 2]],
    // Older per-path lists: which of these keep happening
    "s2_pattern:mind-body:night": [["MB-03", 1], ["MB-01", 1]],
    "s2_pattern:mind-body:crash": [["MB-01", 2]],
    "s2_pattern:mind-body:small": [["MB-04", 2]],
    "s2_pattern:mind-body:hold": [["MB-02", 2]],
    "s2_pattern:mind-body:last": [["MB-05", 2]],
    "s2_pattern:spiritual-gifts:hit": [["SG-02", 2]],
    "s2_pattern:spiritual-gifts:ask": [["SG-03", 2]],
    "s2_pattern:spiritual-gifts:quiet": [["SG-06", 1]],
    "s2_pattern:spiritual-gifts:fog": [["SG-03", 2]],
    "s2_pattern:spiritual-gifts:compare": [["SG-01", 1]],
    "s2_pattern:money-receiving:bill": [["MR-01", 2]],
    "s2_pattern:money-receiving:fine": [["MR-02", 2]],
    "s2_pattern:money-receiving:tight": [["MR-01", 2]],
    "s2_pattern:money-receiving:give": [["MR-02", 1], ["MR-04", 1]],
    "s2_pattern:money-receiving:wait": [["MR-04", 1], ["MR-06", 1]],
    "s2_pattern:business-impact:post": [["BI-01", 1], ["BI-06", 1]],
    "s2_pattern:business-impact:value": [["BI-06", 1]],
    "s2_pattern:business-impact:launch": [["BI-06", 2]],
    "s2_pattern:business-impact:busy": [["BI-06", 2]],
    "s2_pattern:business-impact:compare": [["BI-01", 1]],
    "s2_pattern:energy-frequency:mood": [["EF-01", 2]],
    "s2_pattern:energy-frequency:alone": [["EF-01", 1], ["EF-05", 1]],
    "s2_pattern:energy-frequency:yes": [["EF-01", 2]],
    "s2_pattern:energy-frequency:heavy": [["EF-05", 1], ["EF-05", 1]],
    "s2_pattern:energy-frequency:carry": [["EF-01", 2]],
    // Older per-path lists: how will you know it's working
    "s2_progress:mind-body:sleep": [["MB-01", 1]],
    "s2_progress:mind-body:shoulders": [["MB-02", 1]],
    "s2_progress:mind-body:respond": [["MB-04", 1]],
    "s2_progress:mind-body:wake": [["MB-01", 1]],
    "s2_progress:mind-body:home": [["MB-02", 1]],
    "s2_progress:spiritual-gifts:act": [["SG-02", 1]],
    "s2_progress:spiritual-gifts:share": [["SG-06", 1]],
    "s2_progress:spiritual-gifts:clear": [["SG-04", 1]],
    "s2_progress:spiritual-gifts:self": [["SG-03", 1]],
    "s2_progress:spiritual-gifts:clients": [["SG-06", 1]],
    "s2_progress:money-receiving:thanks": [["MR-02", 1]],
    "s2_progress:money-receiving:calm": [["MR-01", 1]],
    "s2_progress:money-receiving:charge": [["MR-04", 1]],
    "s2_progress:money-receiving:help": [["MR-02", 1]],
    "s2_progress:money-receiving:spend": [["MR-06", 1]],
    "s2_progress:business-impact:show": [["BI-01", 1]],
    "s2_progress:business-impact:find": [["BI-06", 1]],
    "s2_progress:business-impact:talk": [["BI-01", 1]],
    "s2_progress:business-impact:reach": [["BI-06", 1]],
    "s2_progress:money-receiving:steady": [["MR-01", 1]],
    "s2_progress:energy-frequency:mine": [["EF-01", 1]],
    "s2_progress:energy-frequency:room": [["EF-01", 1]],
    "s2_progress:energy-frequency:no": [["EF-01", 1]],
    "s2_progress:energy-frequency:steady": [["EF-05", 1]],
    "s2_progress:energy-frequency:peace": [["EF-04", 1]]
  };

  // Short narrowing screen for each selected path that is not first (branching, Dec 9 2026).
  // One screen per extra path, 5 or 6 chips in the member's own words, one chip per hidden subcategory.
  var NARROW = {
    "mind-body": { prompt: "When it comes to Mind & Body, which of these feels most like you?", options: [
      { id: "rest", label: "I do so much for everyone, and resting feels wrong.", sub: "MB-01" },
      { id: "safe", label: "My body stays braced, even when nothing is wrong.", sub: "MB-02" },
      { id: "mind", label: "My thoughts keep running, and I can’t switch them off.", sub: "MB-03" },
      { id: "worry", label: "Worry rises in my chest and takes over my day.", sub: "MB-04" },
      { id: "care", label: "My own routines slip first, and I know I need them.", sub: "MB-05" },
      { id: "gentle", label: "I’m hard on myself, and I want to feel okay as I am.", sub: "MB-06" } ] },
    "spiritual-gifts": { prompt: "When it comes to Spiritual Gifts, which of these feels most like you?", options: [
      { id: "open", label: "I sense there is more in me, and I want to open it.", sub: "SG-01" },
      { id: "trust", label: "I get the hit, then a few minutes later I talk myself out of it.", sub: "SG-02" },
      { id: "discern", label: "I can’t always tell guidance from noise, so I ask everyone else first.", sub: "SG-03" },
      { id: "god", label: "I used to feel close to God, and now it feels far away.", sub: "SG-04" },
      { id: "purpose", label: "I feel like I’m meant for something, and I don’t know what.", sub: "SG-05" },
      { id: "express", label: "My gifts feel separate from my everyday life, and I keep them to myself.", sub: "SG-06" } ] },
    "money-receiving": { prompt: "When it comes to Money & Receiving, which of these feels most like you?", options: [
      { id: "m_safe", label: "Feeling scared or tense about money.", sub: "MR-01" },
      { id: "m_receive", label: "Finding it hard to receive.", sub: "MR-02" },
      { id: "m_ceiling", label: "Stuck at the same amount of money.", sub: "MR-03" },
      { id: "m_worth", label: "Not asking for what I’m worth.", sub: "MR-04" },
      { id: "m_future", label: "Worrying about money down the road.", sub: "MR-05" },
      { id: "m_hold", label: "Money comes in, then slips away.", sub: "MR-06" } ] },
    "business-impact": { prompt: "When it comes to Business & Impact, which of these feels most like you?", options: [
      { id: "b_seen", label: "Hiding instead of showing up.", sub: "BI-01" },
      { id: "b_decide", label: "Second-guessing my business choices.", sub: "BI-02" },
      { id: "b_capacity", label: "Feeling like I can’t handle more.", sub: "BI-03" },
      { id: "b_soul", label: "A business that doesn’t feel like me.", sub: "BI-04" },
      { id: "b_lead", label: "Shrinking when it’s time to lead.", sub: "BI-05" },
      { id: "b_moment", label: "Feeling stuck in my business.", sub: "BI-06" },
      { id: "b_clients", label: "Getting clients and making sales.", sub: "BI-07" },
      { id: "b_price", label: "Setting and holding my prices.", sub: "BI-08" } ] },
    "energy-frequency": { prompt: "When it comes to Energy & Frequency, which of these feels most like you?", options: [
      { id: "e_bound", label: "Letting other people’s energy in.", sub: "EF-01" },
      { id: "e_back", label: "Feeling spread too thin.", sub: "EF-02" },
      { id: "e_align", label: "Feeling out of the flow.", sub: "EF-03" },
      { id: "e_ground", label: "Not feeling grounded.", sub: "EF-04" },
      { id: "e_clear", label: "Carrying heavy energy.", sub: "EF-05" },
      { id: "e_sense", label: "Feeling everything, then getting wiped out.", sub: "EF-06" } ] }
  };
  Object.keys(NARROW).forEach(function (p) {
    NARROW[p].options.forEach(function (o) { MAP["sub_" + p + ":" + o.id] = [[o.sub, 2]]; });
  });

  function subByCode(code) { for (var i = 0; i < SUBS.length; i++) if (SUBS[i].code === code) return SUBS[i]; return null; }
  function subsForPath(path) { return SUBS.filter(function (s) { return s.path === path; }); }
  function chipMap(qid, chip, path) {
    return MAP[qid + ":" + path + ":" + chip] || MAP[qid + ":" + chip] || null;
  }

  root.RH_TAXONOMY = { PATHS: PATHS, SUBS: SUBS, MAP: MAP, NARROW: NARROW, THEME_TO_SUB: THEME_TO_SUB, DEFAULT_SUB: DEFAULT_SUB,
    subByCode: subByCode, subsForPath: subsForPath, chipMap: chipMap };
})(typeof window !== "undefined" ? window : globalThis);

/* ---- Scoring: one subcategory result per selected path ---- */
(function (root) {
  var TX = root.RH_TAXONOMY;
  function arr(x) { return x == null ? [] : [].concat(x); }
  function optionLabel(C, qid, chip, path) {
    var q = (C.QUESTIONS || []).filter(function (x) { return x.id === qid; })[0];
    if (!q) return "";
    var lists = [];
    if (q.byCategory) { if (path && q.byCategory[path]) lists.push(q.byCategory[path]); Object.keys(q.byCategory).forEach(function (k) { lists.push(q.byCategory[k]); }); }
    if (q.options) lists.push(q.options);
    for (var i = 0; i < lists.length; i++) { var o = lists[i].filter(function (x) { return x.id === chip; })[0]; if (o) return o.label; }
    return "";
  }
  function optionThemes(C, qid, chip, path) {
    var q = (C.QUESTIONS || []).filter(function (x) { return x.id === qid; })[0];
    if (!q) return [];
    var lists = [];
    if (q.byCategory) { if (path && q.byCategory[path]) lists.push(q.byCategory[path]); }
    if (q.options) lists.push(q.options);
    for (var i = 0; i < lists.length; i++) { var o = lists[i].filter(function (x) { return x.id === chip; })[0]; if (o) return o.themes || []; }
    return [];
  }
  // input: { paths: [selected path ids], primary, answers: {qid:{sel,text,otherText}}, C }
  TX.compute = function (input) {
    var C = input.C || {}, answers = input.answers || {};
    var paths = (input.paths || []).filter(function (p) { return TX.PATHS[p]; });
    var primary = TX.PATHS[input.primary] ? input.primary : (paths[0] || "mind-body");
    if (paths.indexOf(primary) < 0) paths = [primary].concat(paths);
    var results = {}, allChips = [], allText = [];
    paths.forEach(function (p) {
      var scores = {}; TX.subsForPath(p).forEach(function (s) { scores[s.code] = 0; });
      results[p] = { path: p, pathLabel: TX.PATHS[p], role: p === primary ? "first" : "also", source: null, scores: scores, chips: [], typed: [], microTag: null, subcategory: null };
    });
    function addChip(p, qid, chip, label, weightScale, via) {
      var r = results[p]; if (!r) return;
      var m = TX.chipMap(qid, chip, p);
      var hits = [];
      if (m) hits = m.filter(function (x) { return r.scores[x[0]] != null; });
      if (!hits.length && !m) {
        // bridge through the existing theme tags
        optionThemes(C, qid, chip, p).forEach(function (t) { var c = TX.THEME_TO_SUB[t]; if (c && r.scores[c] != null) hits.push([c, 0.5]); });
      }
      hits.forEach(function (x) { r.scores[x[0]] += x[1] * (weightScale == null ? 1 : weightScale); });
      var entry = { question: qid, chip: chip, text: label, via: via || "tap", points: hits.map(function (x) { return x[0] + " +" + (x[1] * (weightScale == null ? 1 : weightScale)); }) };
      r.chips.push(entry); allChips.push(Object.assign({ path: p }, entry));
    }
    Object.keys(answers).forEach(function (qid) {
      var a = answers[qid] || {};
      if (qid === "s1_area" || qid === "s1_primary" || /^ky_/.test(qid)) return;
      var sel = arr(a.sel);
      if (/^sub_/.test(qid)) {
        var sp = qid.slice(4);
        sel.forEach(function (chip) {
          var o = ((TX.NARROW[sp] || {}).options || []).filter(function (x) { return x.id === chip; })[0];
          // The narrowing answer is the member's own pick of what feels most like them: it decides the subcategory when given.
          addChip(sp, qid, chip, o ? o.label : chip, 3, "narrowing");
        });
      } else if (qid === "s4_connected" || qid === "s4_first") {
        // Connected patterns: each pattern belongs to a category; counts lightly for that path.
        sel.forEach(function (chip) {
          var c = (C.CONTRIBUTING || []).filter(function (x) { return x.id === chip; })[0]; if (!c) return;
          var p = results[c.category] ? c.category : null; if (!p) return;
          (c.themes || []).forEach(function (t) { var code = TX.THEME_TO_SUB[t]; if (code && results[p].scores[code] != null) results[p].scores[code] += 0.5; });
          results[p].chips.push({ question: qid, chip: chip, text: c.label, via: "tap", points: [] });
        });
      } else {
        sel.forEach(function (chip) {
          if (chip === "other") return;
          // A chip belongs to the path whose option list holds it; per-path lists use their path.
          var owner = null;
          paths.forEach(function (p) { if (!owner && TX.chipMap(qid, chip, p) && (TX.MAP[qid + ":" + p + ":" + chip] || TX.MAP[qid + ":" + chip])) owner = p; });
          if (!owner) {
            var q = (C.QUESTIONS || []).filter(function (x) { return x.id === qid; })[0];
            if (q && q.byCategory) { paths.forEach(function (p) { var l = q.byCategory[p] || []; if (!owner && l.some(function (o) { return o.id === chip; })) owner = p; }); }
          }
          if (!owner) owner = primary;
          addChip(owner, qid, chip, optionLabel(C, qid, chip, owner), 1, "tap");
        });
      }
      // typed phrasing: kept unchanged; light signal (at most half) through theme word lists, bridged to the subcategory of that path.
      var typed = [];
      if (a.text && String(a.text).trim()) typed.push(String(a.text).trim());
      if (a.otherText && String(a.otherText).trim() && sel.indexOf("other") >= 0) typed.push(String(a.otherText).trim());
      typed.forEach(function (txt) {
        var target = /^sub_/.test(qid) ? qid.slice(4) : primary;
        var themes = [];
        try { themes = (C.THEMES && root.RF_MYREV_THEMES_FROM_TEXT) ? root.RF_MYREV_THEMES_FROM_TEXT(txt) : []; } catch (e) {}
        if (!themes.length && C.THEMES) {
          var low = txt.toLowerCase();
          Object.keys(C.THEMES).forEach(function (t) { if ((C.THEMES[t].words || []).some(function (w) { return low.indexOf(w) >= 0; })) themes.push(t); });
        }
        var pts = [];
        themes.forEach(function (t) { var code = TX.THEME_TO_SUB[t]; if (code && results[target] && results[target].scores[code] != null) { results[target].scores[code] += 0.5; pts.push(code + " +0.5"); } });
        if (results[target]) results[target].typed.push({ question: qid, text: txt, points: pts });
        allText.push({ question: qid, path: target, text: txt });
      });
    });
    // pick winner per path
    var out = paths.map(function (p) {
      var r = results[p], codes = Object.keys(r.scores);
      var best = null, bestScore = 0;
      codes.forEach(function (c) { if (r.scores[c] > bestScore) { bestScore = r.scores[c]; best = c; } });
      var tied = codes.filter(function (c) { return r.scores[c] === bestScore && bestScore > 0; });
      if (tied.length > 1) {
        // tie: prefer the subcategory from a "more of" or narrowing answer
        var pref = null;
        r.chips.forEach(function (ch) { if (pref) return; if (ch.question === "mb_more" || ch.via === "narrowing") { var m = TX.chipMap(ch.question, ch.chip, p) || []; if (m[0] && tied.indexOf(m[0][0]) >= 0) pref = m[0][0]; } });
        best = pref || tied[0];
      }
      if (!best) { best = TX.DEFAULT_SUB[p]; r.source = "path default"; }
      else r.source = r.chips.some(function (c) { return c.via === "narrowing"; }) ? "narrowing screen" : "chips";
      var sub = TX.subByCode(best) || {};
      r.subcategory = best; r.subcategoryName = sub.name || ""; r.revealTitle = sub.title || "";
      r.checkIn = sub.checkIn || ""; r.activations = (sub.activations || []).map(function (x) { return { name: x[0], slug: x[1] }; });
      // micro-tag: the strongest tapped chip inside the winning subcategory
      var micro = null;
      r.chips.forEach(function (ch) { if (micro) return; var m = TX.chipMap(ch.question, ch.chip, p) || []; if (m.some(function (x) { return x[0] === best; })) micro = ch; });
      if (!micro && r.chips.length) micro = r.chips[0];
      r.microTag = micro ? { question: micro.question, chip: micro.chip, text: micro.text } : null;
      return r;
    });
    var first = out.filter(function (r) { return r.role === "first"; })[0] || out[0] || null;
    return { v: 1, at: new Date().toISOString(), path_primary: primary, paths_selected: paths, paths: out,
      primary_subcategory: first ? first.subcategory : null, raw_chips: allChips, raw_typed: allText };
  };
})(typeof window !== "undefined" ? window : globalThis);
