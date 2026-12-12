/* Mind & Body engine (Dec 10 2026, Rachael's brief). Mock-up only.
   Nine hidden Mind & Body subcategories, adaptive answer sets, a points system (+5 / +3 / +1 / +5),
   confirmed and rejected themes, recognized and confirmed patterns that shape the personalized Revolution. Members are not assigned an identity here.
   Scores are always recalculated from the saved answers, so going back, editing or resuming never double-counts.
   Codes and subcategory names are never shown to members. */
(function (root) {
  "use strict";
  var W = { explicit: 5, strong: 3, support: 1, confirm: 5, typed: 1.5, confirmGap: 1 }; // configurable for testing

  // ---------- the nine subcategories ----------
  var SUBS = {
    stress_overwhelm: { name: "Stress & Overwhelm", legacy: "", q1: "overwhelm", title: "From Overwhelmed to Present",
      focus: "Your focus is feeling present, supported and at ease, without carrying everything on your own.",
      heart: "the weight of everything you carry", words: ["overwhelm", "too much", "stress", "busy", "pressure", "juggl"],
      acts: [["Nervous System Recalibration Activation", "nervous-system-recalibration"], ["Slowing the Mind", "slowing-the-mind"], ["Nervous System Expansion", "nervous-system-expansion"]],
      step: "Take ten quiet minutes for yourself today, and let one thing on your list wait.",
      ind: [["ind_calm_busy", "Feeling calm when life is busy", "Overwhelmed", "Calm", "How calm did you feel when things got busy today?"],
            ["ind_manage", "Managing my day without feeling buried", "Buried", "On top of it", "Did your day feel manageable today?"],
            ["ind_me_time", "Having time and energy for me", "None left", "Plenty for me", "Did you have some time and energy for yourself today?"]] },
    emotional_wellbeing: { name: "Emotional Wellbeing", legacy: "", q1: "not_myself", title: "At Peace With Your Feelings",
      focus: "Your focus is feeling steady in your emotions, so hard moments pass without taking over your day.",
      heart: "how big your feelings get", words: ["sad", "cry", "angry", "frustrat", "emotion", "upset", "snap", "moody"],
      acts: [["Lifting Emotional Anxiety", "lifting-emotional-anxiety"], ["Embodiment Activation", "embodiment-activation"], ["Nervous System Expansion", "nervous-system-expansion"]],
      step: "When a big feeling comes up today, pause, place a hand on your heart, and take three slow breaths.",
      ind: [["ind_steady", "Feeling steady in my emotions", "All over the place", "Steady", "How steady did your emotions feel today?"],
            ["ind_bounce", "Coming back to calm after a hard moment", "Stuck in it", "Back quickly", "Did you find your way back to calm today?"],
            ["ind_kind_feel", "Letting myself feel without judging it", "Hard on myself", "Gentle", "Were you gentle with your feelings today?"]] },
    mental_clarity: { name: "Mental Clarity", legacy: "MB-03", q1: "mind", title: "A Calm, Clear Mind",
      focus: "Your focus is a quieter mind, so you can think clearly and trust your decisions.",
      heart: "a mind that won’t switch off", words: ["overthink", "thoughts", "racing", "mind", "decide", "decision", "focus", "scattered"],
      acts: [["Slowing the Mind", "slowing-the-mind"], ["Clearing Activation", "clearing-activation"], ["Lifting You Higher Activation: Raise your Vibration Above The Matrix Frequencies", "lifting-you-higher-activation"]],
      step: "Before bed tonight, write down what’s on your mind, then close the notebook.",
      ind: [["ind_quiet", "Being able to quiet my thoughts", "Always racing", "Quiet", "How quiet did your mind feel today?"],
            ["ind_decide", "Trusting my decisions", "Second-guessing", "Confident", "Did you trust your decisions today?"],
            ["ind_focus", "Focusing on what matters", "Scattered", "Focused", "Were you able to focus on what mattered today?"]] },
    rest_restoration: { name: "Rest & Restoration", legacy: "MB-01", q1: "rest", title: "Rested and Restored",
      focus: "Your focus is resting without guilt, so you wake up feeling like yourself again.",
      heart: "how hard it is to truly rest", words: ["rest", "sleep", "tired", "slow down", "switch off", "guilt", "productive"],
      acts: [["Slowing the Mind", "slowing-the-mind"], ["Nervous System Recalibration Activation", "nervous-system-recalibration"], ["Lifting Emotional Anxiety", "lifting-emotional-anxiety"]],
      step: "Give yourself fifteen minutes today with nothing to get done, and notice how rest feels.",
      ind: [["ind_rest_guilt", "Resting without guilt", "Guilty", "Free to rest", "Did you let yourself rest without guilt today?"],
            ["ind_switch", "Switching off at the end of the day", "Can’t switch off", "Easily", "Were you able to switch off tonight?"],
            ["ind_rested", "Waking up rested", "Exhausted", "Rested", "How rested did you feel when you woke up today?"]] },
    safety_stability: { name: "Safety & Stability", legacy: "MB-04+MB-02", q1: "on_edge", title: "Steady and At Ease",
      focus: "Your focus is feeling safe and settled in your body, even when life moves fast.",
      heart: "feeling on edge", words: ["on edge", "anxious", "anxiety", "worry", "unsafe", "tense", "relax", "nervous", "ground"],
      acts: [["Nervous System Recalibration Activation", "nervous-system-recalibration"], ["Grounding Activation", "grounding"], ["10 Min Earth Star Activation", "10-min-earth-star-activation"]],
      step: "Once today, feel your feet on the floor and let your shoulders drop for a few breaths.",
      ind: [["ind_safe_body", "Feeling safe and settled in my body", "On edge", "Settled", "How settled did your body feel today?"],
            ["ind_relax", "Relaxing without bracing for what’s next", "Braced", "Relaxed", "Were you able to relax today?"],
            ["ind_grounded", "Feeling grounded when things change", "Thrown off", "Grounded", "Did you feel grounded today?"]] },
    self_worth: { name: "Self-Worth & Self-Relationship", legacy: "MB-06+MB-05", q1: "self", title: "Gentle With Yourself",
      focus: "Your focus is seeing your own worth, and giving yourself the kindness you give everyone else.",
      heart: "the way you treat yourself", words: ["worth", "enough", "myself", "critic", "hard on", "guilt", "deserve", "confiden"],
      acts: [["Worthiness", "worthiness"], ["More Than Enough Activation", "more-than-enough-activation"], ["Power Activation", "power-activation"]],
      step: "Tonight, write down one thing you did well today, however small.",
      ind: [["ind_value", "Seeing my own value", "Hard to see", "Clear", "Did you notice your own value today?"],
            ["ind_needs", "Putting my needs on the list", "Always last", "A priority", "Did you make room for your needs today?"],
            ["ind_compassion", "Speaking to myself with kindness", "Harsh", "Kind", "Were you kind to yourself today?"]] },
    embodiment_connection: { name: "Embodiment & Connection", legacy: "", q1: "disconnected", title: "At Home in Your Body",
      focus: "Your focus is coming home to your body, and noticing what you need.",
      heart: "feeling far away from yourself", words: ["disconnect", "body", "numb", "autopilot", "present", "lost myself", "need"],
      acts: [["Embodiment Activation", "embodiment-activation"], ["Grounding Activation", "grounding"], ["Nervous System Expansion", "nervous-system-expansion"]],
      step: "Once today, stop and ask yourself: what do I need right now?",
      ind: [["ind_home_body", "Feeling at home in my body", "Far away", "At home", "Did you feel at home in your body today?"],
            ["ind_notice", "Noticing what I need", "No idea", "I know", "Did you notice what you needed today?"],
            ["ind_present", "Being present in my day", "On autopilot", "Present", "How present did you feel today?"]] },
    energy_vitality: { name: "Energy & Vitality", legacy: "", q1: "exhausted", title: "Full of Energy Again",
      focus: "Your focus is getting your energy back, so there’s enough left for you.",
      heart: "how drained you feel", words: ["exhaust", "drained", "energy", "depleted", "motivat", "tired", "burn"],
      acts: [["Clearing Activation", "clearing-activation"], ["Pink Cloud Activation", "pink-cloud-activation"], ["Power Activation", "power-activation"]],
      step: "Notice one thing today that gives you energy, and one thing that takes it.",
      ind: [["ind_energy", "Having energy through the day", "Running on empty", "Energized", "How was your energy today?"],
            ["ind_motivation", "Feeling motivated", "Flat", "Motivated", "Did you feel motivated today?"],
            ["ind_recover", "Bouncing back after a busy day", "Wiped out", "Restored", "Did you recover well after your day?"]] },
    control_responsibility: { name: "Control & Over-Responsibility", legacy: "", q1: "responsible", title: "Free to Let Go",
      focus: "Your focus is letting go of what isn’t yours to carry, and letting yourself be supported.",
      heart: "feeling responsible for everything", words: ["responsib", "control", "everyone", "let go", "delegat", "plan", "help"],
      acts: [["Nervous System Recalibration Activation", "nervous-system-recalibration"], ["Protection & Shielding Activation", "protection-shielding"], ["Slowing the Mind", "slowing-the-mind"]],
      step: "Choose one small thing today to hand to someone else, or let it be good enough.",
      ind: [["ind_letgo", "Letting go of what isn’t mine to carry", "Carrying it all", "Lighter", "Did you let go of something that wasn’t yours today?"],
            ["ind_boundaries", "Keeping my boundaries", "No boundaries", "Clear", "Did you keep your boundaries today?"],
            ["ind_ask_help", "Asking for and accepting help", "Never", "Easily", "Did you let someone help you today?"]] }
  };
  var ORDER = Object.keys(SUBS);
  // Themes outside Mind & Body that answers can point to (no new subcategories: these already exist).
  var OUTSIDE = {
    ef_boundaries: { cat: "energy-frequency", catName: "Energy & Frequency", name: "Clear of other people’s energy", title: "Clear and Protected", code: "EF-01", acts: [["Protection & Shielding Activation", "protection-shielding"]] },
    mr_receive: { cat: "money-receiving", catName: "Money & Receiving", name: "Receiving", title: "Open to Receive", code: "MR-02", acts: [["Prosperity Flow Activation", "prosperity-flow-activation"]] }
  };
  var S = { so: "stress_overwhelm", ew: "emotional_wellbeing", mc: "mental_clarity", rr: "rest_restoration", ss: "safety_stability",
    sw: "self_worth", ec: "embodiment_connection", ev: "energy_vitality", cr: "control_responsibility", eb: "ef_boundaries", mr: "mr_receive" };
  function P(o) { var r = {}; Object.keys(o).forEach(function (k) { r[S[k] || k] = o[k]; }); return r; }

  // ---------- Section 2 ----------
  var Q1 = [
    { id: "overwhelm", label: "Overwhelmed by everything I carry", sub: S.so, say: "overwhelmed by everything you carry", title: "Let’s give your mind some quiet.", cine: "Overwhelm" },
    { id: "not_myself", label: "Emotionally unsettled", sub: S.ew, say: "feeling emotionally unsettled", title: "Let’s help you feel like yourself again.", cine: "Feeling emotionally unsettled" },
    { id: "mind", label: "Constantly overthinking", sub: S.mc, say: "overthinking", title: "Let’s give your mind some quiet.", cine: "Overthinking" },
    { id: "rest", label: "Struggling to slow down and rest", sub: S.rr, say: "struggling to slow down and rest", title: "Let’s make more room for you.", cine: "Struggling to rest" },
    { id: "on_edge", label: "On edge or unable to relax", sub: S.ss, say: "feeling on edge", title: "Let’s help your body feel lighter.", cine: "Feeling on edge" },
    { id: "self", label: "The way I feel about myself", sub: S.sw, say: "hard on yourself", title: "It’s your turn now.", cine: "How you feel about yourself" },
    { id: "disconnected", label: "Disconnected from myself or my body", sub: S.ec, say: "feeling disconnected from yourself", title: "Let’s help your body feel lighter.", cine: "Feeling disconnected" },
    { id: "exhausted", label: "Exhausted or depleted", sub: S.ev, say: "exhausted", title: "Let’s make more room for you.", cine: "Exhaustion" },
    { id: "responsible", label: "Responsible for everything", sub: S.cr, say: "carrying responsibility for everything", title: "Let’s help you feel like yourself again.", cine: "Carrying everything" }
  ];
  // "If this changed, what would you love to feel instead?" Five per first-question answer.
  function M(id, label, feel, ic, pts, kind) { return { id: id, label: label, feel: feel, ic: ic, pts: P(pts), kind: kind || "feel" }; }
  var Q2 = {
    overwhelm: [M("calm_busy2", "Calm, even when life is busy", "calm", "wave", { so: 3 }), M("let_go_all", "To stop feeling responsible for everything", "lighter", "heart", { cr: 3, so: 1 }, "life"),
      M("energy_me", "More energy for myself", "energized", "sun", { ev: 3, so: 1 }), M("present_love", "More present with the people I love", "present", "heart", { so: 3, ec: 1 }, "life"),
      M("enjoy_life", "To enjoy my life instead of managing it", "lighter", "sun", { so: 3, cr: 1 }, "life")],
    not_myself: [M("steady_em", "Steady in my emotions", "steady", "wave", { ew: 3, ss: 1 }), M("pass_through", "Feelings that pass without taking over my day", "lighter", "cloud", { ew: 3 }, "life"),
      M("happier", "Lighter and happier", "lighter", "sun", { ew: 3, ev: 1 }), M("calm_respond", "To respond calmly instead of snapping", "calm", "wave", { ew: 3, so: 1 }, "life"),
      M("understand", "To understand what I’m feeling", "connected", "leaf", { ew: 3, ec: 1 })],
    mind: [M("quiet_mind", "A quiet mind", "clear", "cloud", { mc: 3 }), M("decide", "To make decisions with confidence", "clear", "spark", { mc: 3, sw: 1 }, "life"),
      M("focus", "To focus on what matters", "focused", "spark", { mc: 3 }, "life"), M("sleep_quiet", "To fall asleep without my thoughts racing", "rested", "moon", { mc: 3, rr: 1 }, "life"),
      M("clear_head", "Clear-headed and light", "clear", "cloud", { mc: 3 })],
    rest: [M("rest_noguilt", "To rest without guilt", "rested", "moon", { rr: 3, sw: 1 }), M("switch_off", "To switch off at the end of the day", "rested", "moon", { rr: 3, mc: 1 }, "life"),
      M("wake_rested", "To wake up rested", "rested", "sun", { rr: 3, ev: 1 }, "life"), M("do_nothing", "To enjoy doing nothing", "at ease", "leaf", { rr: 3 }),
      M("not_measure", "To stop measuring my day by what I got done", "at ease", "heart", { rr: 3, sw: 1 }, "life")],
    on_edge: [M("safe_settled", "Safe and settled in my body", "safe", "leaf", { ss: 3, ec: 1 }), M("relax_ok", "To relax without waiting for something to go wrong", "at ease", "wave", { ss: 3 }, "life"),
      M("grounded", "Grounded and steady", "grounded", "leaf", { ss: 3 }), M("steady_change", "Steady when things change", "steady", "wave", { ss: 3, cr: 1 }, "life"),
      M("breathe", "To breathe easy", "at ease", "cloud", { ss: 3 })],
    self: [M("enough", "Good enough as I am", "worthy", "heart", { sw: 3 }), M("kind_self", "To speak to myself kindly", "kind", "heart", { sw: 3, ew: 1 }, "life"),
      M("my_needs", "To make my needs a priority", "cared for", "heart", { sw: 3, cr: 1 }, "life"), M("no_guilt_want", "To stop feeling guilty for wanting things", "free", "spark", { sw: 3, mr: 1 }),
      M("own_value", "To trust my own value", "confident", "spark", { sw: 3 })],
    disconnected: [M("body_connected", "At home in my body", "connected", "leaf", { ec: 3 }), M("notice_needs", "To notice what I need", "connected", "leaf", { ec: 3, sw: 1 }, "life"),
      M("present_now", "Present instead of on autopilot", "present", "sun", { ec: 3, mc: 1 }, "life"), M("like_me", "Like myself again", "like yourself", "heart", { ec: 3, ew: 1 }),
      M("enjoy_body", "To enjoy being in my body", "alive", "sun", { ec: 3 }, "life")],
    exhausted: [M("wake_energy", "To wake up with energy", "energized", "sun", { ev: 3, rr: 1 }, "life"), M("energy_left", "Energy left for me at the end of the day", "energized", "sun", { ev: 3, cr: 1 }, "life"),
      M("motivated", "Motivated again", "motivated", "spark", { ev: 3 }), M("alive", "Alive and light", "alive", "sun", { ev: 3, ew: 1 }),
      M("no_crash", "To do what I love without crashing", "energized", "spark", { ev: 3, rr: 1 }, "life")],
    responsible: [M("let_go_ok", "To let go without everything falling apart", "lighter", "wave", { cr: 3, ss: 1 }), M("share_load", "To share the load", "supported", "heart", { cr: 3, mr: 1 }, "life"),
      M("trust_help", "To trust others to help", "supported", "heart", { cr: 3, mr: 1 }, "life"), M("no_whatif", "To stop planning for every what-if", "at ease", "cloud", { cr: 3, mc: 1 }),
      M("my_time", "Time that’s just mine", "free", "moon", { cr: 3, sw: 1 }, "life")]
  };
  var WHY_BASE = [{ id: "tired_of", label: "I’m tired of feeling this way." }, { id: "family", label: "I want to be more present with my family." },
    { id: "lost", label: "I feel like I’ve lost myself." }, { id: "enjoy", label: "I want to enjoy the life I’ve created." }];
  var WHY_ADAPT = {
    overwhelm: ["why_keepup", "I can’t keep up with everything anymore.", { so: 1 }], not_myself: ["why_steady", "I want to feel steady again.", { ew: 1 }],
    mind: ["why_mind", "I want my mind to feel like mine again.", { mc: 1 }], rest: ["why_body", "My body is telling me to slow down.", { rr: 1 }],
    on_edge: ["why_safe", "I want to feel safe in my own skin.", { ss: 1 }], self: ["why_better", "I’m ready to treat myself better.", { sw: 1 }],
    disconnected: ["why_me", "I want to feel like me again.", { ec: 1 }], exhausted: ["why_energy", "I miss having energy for what I love.", { ev: 1 }],
    responsible: ["why_carry", "I can’t keep carrying it all.", { cr: 1 }]
  };

  // ---------- Section 3 (answers chosen by what they've shared so far) ----------
  function O(id, label, pts, pattern) { return { id: id, label: label, pts: P(pts), pattern: pattern || "" }; }
  var WHEN = [O("others_need", "When other people need something from me", { cr: 3, so: 1, eb: 1 }), O("too_much", "When I have too much to do", { so: 3, cr: 1 }),
    O("off_plan", "When things don’t go to plan", { cr: 3, ss: 1 }), O("time_alone", "When I finally have time to myself", { rr: 3, mc: 1 }),
    O("night", "At night, when I try to switch off", { mc: 3, rr: 1 }), O("around_people", "When I’m around other people’s moods", { eb: 3, ew: 1 }),
    O("compare", "When I compare myself to others", { sw: 3 }), O("mistake", "When I make a mistake", { sw: 3, ew: 1 }),
    O("tense", "When my body feels tense or tight", { ss: 3, ec: 1 }), O("morning", "When I wake up", { ev: 3, rr: 1 }),
    O("conflict", "When there’s tension or conflict", { ew: 3, ss: 1 }), O("autopilot", "When I’m busy and running on autopilot", { ec: 3, so: 1 }),
    O("all_day", "Most of my day", { so: 1, ev: 1 })];
  var RESPOND = [O("push", "I push through and keep going", { rr: 3, cr: 1, ev: 1 }, "Pushing through"), O("withdraw", "I pull away and want to be alone", { ew: 1, ev: 1, eb: 1 }, "Pulling away"),
    O("control", "I try to get everything back under control", { cr: 3, ss: 1 }, "Over-Responsibility"), O("snap", "I get frustrated or snap", { ew: 3, so: 1 }, "Big reactions"),
    O("hard_self", "I’m hard on myself for not handling it better", { sw: 3 }, "Self-criticism"), O("freeze", "I struggle to do anything at all", { ev: 3, ss: 1 }, "Shutting down"),
    O("spiral", "My thoughts spin and I replay it", { mc: 3 }, "Overthinking"), O("numb", "I switch off from how I feel", { ec: 3, ew: 1 }, "Going numb"),
    O("others_first", "I put everyone else first", { cr: 3, sw: 1, mr: 1 }, "Putting others first")];
  var HARD = [O("permission", "Letting myself come first", { sw: 3, cr: 1 }), O("trust_slow", "Trusting things will be okay if I slow down", { rr: 3, ss: 1, cr: 1 }),
    O("boundaries", "Setting boundaries with other people", { eb: 3, cr: 1 }), O("know_need", "Knowing what I actually need", { ec: 3 }),
    O("quiet_start", "Quieting my mind long enough to start", { mc: 3 }), O("energy_start", "Finding the energy to begin", { ev: 3 }),
    O("feel_safe", "Feeling safe enough to relax", { ss: 3 }), O("let_feel", "Letting myself feel what I feel", { ew: 3 }),
    O("receive_help", "Letting other people help me", { mr: 3, cr: 1 }), O("old_pattern", "Breaking a pattern I’ve lived with for years", { so: 1 })];
  var DONT_KNOW = { id: "dont_know", label: "I don’t know yet", pts: {} };

  // ---------- Section 5 ----------
  var CONNECT = {
    stress_overwhelm: "How much I’m carrying day to day", emotional_wellbeing: "How I handle big feelings", mental_clarity: "How busy my mind gets",
    rest_restoration: "How hard it is to truly rest", safety_stability: "Feeling safe enough to relax", self_worth: "My sense of worth outside of what I do",
    embodiment_connection: "How connected I feel to my body", energy_vitality: "How drained I feel by the end of the day",
    control_responsibility: "The pressure I put on myself to hold everything together", ef_boundaries: "The boundaries I keep with other people",
    mr_receive: "My relationship with receiving support"
  };
  // Recurring patterns (Dec 10 2026). Shown as "Does this sound like you?" and confirmed or rejected by the member.
  // from: answer id -> points toward recognising the pattern. Confirmed patterns shape the three things to watch,
  // the recommended activations, the first step and the guidance. Rejected patterns are never used.
  function PT(id, name, line, sub, from, ind, act, step, guide) { return { id: id, name: name, line: line, sub: S[sub] || sub, from: from, ind: ind, act: act, step: step, guide: guide }; }
  var PATTERNS = [
    PT("over_resp", "Carrying more than my share", "I take on more than my share, because it feels like it all depends on me.", "cr",
      { control: 3, others_first: 1, others_need: 2, off_plan: 1, boundaries: 1, receive_help: 2, responsible: 3, overwhelm: 1, why_carry: 2, let_go_all: 2, let_go_ok: 2, share_load: 1 },
      "ind_letgo", ["Protection & Shielding Activation", "protection-shielding"], "Choose one small thing today to hand to someone else, or let it be good enough.",
      "We’ll watch for letting go of what isn’t yours to carry."),
    PT("push", "Pushing through", "I keep going past what my body is asking for.", "rr",
      { push: 3, trust_slow: 2, time_alone: 1, rest: 2, exhausted: 1, rest_noguilt: 2, not_measure: 2, why_body: 2 },
      "ind_rest_guilt", ["Nervous System Recalibration Activation", "nervous-system-recalibration"], "Pause once today before you push on, and ask your body what it needs first.",
      "We’ll watch for resting without guilt."),
    PT("cant_switch", "Can’t switch off", "Even when I’m tired, my mind keeps going.", "mc",
      { spiral: 3, night: 3, time_alone: 1, quiet_start: 2, mind: 3, sleep_quiet: 2, quiet_mind: 2, switch_off: 2 },
      "ind_switch", ["Slowing the Mind", "slowing-the-mind"], "Tonight, put your phone away ten minutes earlier and write down what’s on your mind.",
      "We’ll watch for switching off at the end of the day."),
    PT("self_crit", "Being hard on myself", "When something goes wrong, I turn on myself first.", "sw",
      { hard_self: 3, mistake: 2, compare: 2, permission: 1, self: 3, kind_self: 2, enough: 2, why_better: 1 },
      "ind_compassion", ["More Than Enough Activation", "more-than-enough-activation"], "The next time the harsh voice shows up, say what you’d say to a friend.",
      "We’ll watch for speaking to yourself with kindness."),
    PT("others_first", "Putting everyone else first", "My needs come last, and I often don’t notice until I’m empty.", "mr",
      { others_first: 3, others_need: 1, permission: 3, receive_help: 1, my_needs: 2, my_time: 2, trust_help: 2, why_carry: 1 },
      "ind_needs", ["Confidence Activation", "confidence-activation"], "Do one thing for you today before anyone asks something of you.",
      "We’ll watch for putting your needs on the list."),
    PT("shut_down", "Shutting down", "When it’s too much, I go flat and can’t get started.", "ev",
      { freeze: 3, withdraw: 2, energy_start: 2, exhausted: 3, morning: 1, motivated: 2, wake_energy: 1, why_energy: 2 },
      "ind_motivation", ["Power Activation", "power-activation"], "Do the smallest next thing today, just five minutes, and let that count.",
      "We’ll watch for feeling motivated again."),
    PT("numb", "Going numb", "I switch off from how I feel and run on autopilot.", "ec",
      { numb: 3, autopilot: 2, tense: 1, know_need: 2, disconnected: 3, notice_needs: 2, present_now: 2, why_me: 1 },
      "ind_notice", ["Embodiment Activation", "embodiment-activation"], "Three times today, stop and ask yourself: what am I feeling right now?",
      "We’ll watch for noticing what you need."),
    PT("big_react", "Big reactions", "My feelings get big fast, and then I snap or spiral.", "ew",
      { snap: 3, conflict: 2, off_plan: 1, let_feel: 2, not_myself: 3, calm_respond: 2, pass_through: 2, steady_em: 1 },
      "ind_bounce", ["Lifting Emotional Anxiety", "lifting-emotional-anxiety"], "When a big feeling comes, put a hand on your heart and take three slow breaths before you answer.",
      "We’ll watch for coming back to calm after a hard moment."),
    PT("absorb", "Absorbing other people’s moods", "I pick up on what everyone around me is feeling and carry it.", "eb",
      { around_people: 3, boundaries: 3, withdraw: 1, conflict: 1, others_need: 1 },
      "ind_boundaries", ["Clearing Activation", "clearing-activation"], "After time with others today, wash your hands slowly and picture their mood rinsing away.",
      "We’ll watch for keeping your boundaries."),
    PT("brace", "Staying braced", "I stay ready for something to go wrong, even when things are fine.", "ss",
      { tense: 2, off_plan: 2, feel_safe: 3, on_edge: 3, relax_ok: 2, steady_change: 2, grounded: 1, why_safe: 2 },
      "ind_relax", ["Grounding Activation", "grounding"], "Once today, feel your feet on the floor and let your shoulders drop for three breaths.",
      "We’ll watch for relaxing without bracing for what’s next.")
  ];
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
    if (!picks.length) return [Q2.overwhelm[0], Q2.rest[0], Q2.mind[0], Q2.self[0], Q2.exhausted[0]];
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
    if (!c.length) { var best = null; ORDER.forEach(function (k) { if (best == null || sc[k] > sc[best]) best = k; }); return best || S.so; }
    if (c.length === 1) return c[0];
    if (sc[c[1]] > sc[c[0]]) return c[1];
    if (sc[c[1]] === sc[c[0]]) { // tie: their "feel instead" answer decides
      var more = sel(a, "mb_more").map(function (id) { return find(Q2ALL, id); }).filter(Boolean)[0];
      if (more && more.pts[c[1]] && !(more.pts[c[0]] >= more.pts[c[1]])) return c[1];
    }
    return c[0];
  }
  function suggestion(a) { // a different Mind & Body focus that pulled clearly ahead in Sections 2–4
    var sc = compute(a, "mb_connect").scores, prim = primaryOf(a, sc), best = null;
    ORDER.forEach(function (k) { if (k !== prim && (best == null || sc[k] > sc[best])) best = k; });
    return best && sc[best] - sc[prim] >= W.confirmGap ? best : null;
  }

  // ---------- Section 5 (Dec 11 2026): zoom out, understand the connection, return to the intention ----------
  // Outside areas are stored as a backend influence profile only. They never assign a second path; they feed recommendations.
  var INFL = {
    money: { cat: "money-receiving", catName: "Money & Receiving", short: "money",
      variants: [
        { id: "money_receive", label: "Finding it hard to receive help, support or money", sub: "MR-02", name: "receiving help and support", when: function (c, r) { return c.indexOf("others_first") >= 0; } },
        { id: "money_worry", label: "Financial worries or uncertainty around money", sub: "MR-01", name: "financial worries" }],
      show: [{ id: "rest", label: "I struggle to switch off and rest", mb: "rest_restoration", pat: "push" },
        { id: "push", label: "I feel pressure to keep working, even when I’m exhausted", mb: "energy_vitality", pat: "push" },
        { id: "thoughts", label: "I find myself thinking about money a lot", mb: "mental_clarity", pat: "cant_switch" },
        { id: "future", label: "It’s hard to feel present because I’m worried about the future", mb: "safety_stability", pat: "brace" }] },
    spirit: { cat: "spiritual-gifts", catName: "Gifts & Spirit", short: "spirit",
      variants: [{ id: "spirit_disc", label: "Feeling disconnected from God, Spirit or my spiritual gifts", sub: "SG-04", name: "feeling disconnected from Spirit or your gifts" }],
      show: [{ id: "alone", label: "I feel like I’m carrying everything on my own", mb: "stress_overwhelm", pat: "over_resp" },
        { id: "doubt", label: "I doubt what I feel or sense", mb: "self_worth", pat: "self_crit" },
        { id: "far", label: "I feel flat, or far away from myself", mb: "embodiment_connection", pat: "numb" },
        { id: "missing", label: "I feel unsettled, like something is missing", mb: "safety_stability", pat: "" }] },
    energy: { cat: "energy-frequency", catName: "Energy & Frequency", short: "energy",
      variants: [
        { id: "energy_others", label: "Picking up other people’s energy, or struggling with boundaries", sub: "EF-01", name: "picking up other people’s energy", when: function (c, r, sc) { return r.indexOf("absorb") < 0 && (c.indexOf("absorb") >= 0 || sc.ef_boundaries > 0); } },
        { id: "energy_ground", label: "Difficulty staying grounded or keeping my energetic boundaries", sub: "EF-04", name: "staying grounded" }],
      show: [{ id: "drained", label: "I feel drained after being around people", mb: "energy_vitality", pat: "absorb" },
        { id: "onedge", label: "My body feels on edge or unsettled", mb: "safety_stability", pat: "brace" },
        { id: "scattered", label: "My mind feels scattered and hard to settle", mb: "mental_clarity", pat: "cant_switch" },
        { id: "notmine", label: "I carry feelings that don’t feel like mine", mb: "emotional_wellbeing", pat: "absorb" }] },
    business: { cat: "business-impact", catName: "Business & Impact", short: "work",
      variants: [{ id: "biz", label: "Pressure around my business, work or being visible", sub: "", name: "pressure around your work" }],
      show: [{ id: "always_on", label: "I can’t switch off from work", mb: "rest_restoration", pat: "cant_switch" },
        { id: "pressure", label: "I keep pushing, even when I’m tired", mb: "energy_vitality", pat: "push" },
        { id: "hold_back", label: "I hold back or doubt myself when I need to show up", mb: "self_worth", pat: "self_crit" },
        { id: "on_me", label: "It feels like it all depends on me", mb: "control_responsibility", pat: "over_resp" }] },
    wellbeing: { cat: "mind-body", catName: "Mind & Body", short: "wellbeing",
      variants: [{ id: "wellbeing", label: "Other parts of my emotional or physical wellbeing", sub: "", name: "other parts of your wellbeing" }],
      show: [{ id: "sleep", label: "My sleep is affected", mb: "rest_restoration", pat: "" },
        { id: "body", label: "I feel it in my body, like tension or tiredness", mb: "safety_stability", pat: "brace" },
        { id: "mood", label: "My mood goes up and down", mb: "emotional_wellbeing", pat: "big_react" },
        { id: "hard_on_me", label: "I’m harder on myself than I’d like", mb: "self_worth", pat: "self_crit" }] }
  };
  var INFL_ORDER = ["money", "spirit", "energy", "business", "wellbeing"];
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
      if (z.key === "wellbeing") { var b = compute(a, "mb_connect").scores, pr = primaryOf(a, b), best = null; ORDER.forEach(function (k) { if (k !== pr && b[k] > 0 && (!best || b[k] > b[best])) best = k; }); if (best && mbs.indexOf(best) < 0) mbs.unshift(best); }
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
    // a Mind & Body area they linked strongly in Question 2 earns a place too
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
    // supporting focus: Mind & Body only. A confirmed pattern's area or an area they linked (rated 2+) in Question 2, seen in 2+ answers.
    var noSubs = patternState(a).rejected.map(function (p) { return p.sub; }), cand = [];
    patternState(a).confirmed.forEach(function (p) { if (SUBS[p.sub]) cand.push(p.sub); });
    influences.forEach(function (f) { if (f.rating >= 2) f.mbAreas.forEach(function (k) { cand.push(k); }); });
    if (intentSwitched && firstPick !== primary) cand.push(firstPick);
    var support = null;
    cand.filter(function (k, i) { return cand.indexOf(k) === i && k !== primary && noSubs.indexOf(k) < 0; }).forEach(function (k) {
      var n = ev.filter(function (e) { return e.key === k; }).length + cand.filter(function (x) { return x === k; }).length;
      if (n >= 2 && sc[k] > 0 && (!support || sc[k] > sc[support])) support = k;
    });
    var supportInfo = support ? { key: support, category: "mind-body", categoryName: "Mind & Body", name: SUBS[support].name, label: SUBS[support].title } : null, secondaryCategory = null;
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
      v: "mb-2026-12-10", category: "mind-body", categoryName: "Mind & Body",
      firstPick: firstPick, primary: primary, primaryName: P0.name, title: P0.title, focus: P0.focus, legacy: P0.legacy,
      suggested: sugg, support: supportInfo, secondaryCategory: secondaryCategory, intentSwitched: intentSwitched, influences: influences,
      patterns: patterns, pattern: patterns[0] || "", patternInfo: pats.map(function (p) { return { id: p.id, name: p.name, line: p.line, guide: p.guide, step: p.step, activation: p.act[0], indicator: p.ind }; }),
      rejectedPatterns: pst.rejected.map(function (p) { return p.name; }), shownPatterns: pst.shown.map(function (p) { return p.name; }),
      emotionalOutcome: emo, tangibleOutcome: life, motivation: why,
      indicators: indicatorsFor(a, primary, primary !== firstPick), activations: (function () { // main focus first, then what the confirmed patterns call for, then the supporting focus
        var SHARED = window.RH_ACT_MAP && RH_ACT_MAP.resultList ? RH_ACT_MAP.resultList(primary, pats, function (p) { return p.act || null; }) : null; if (SHARED && SHARED.length) return SHARED; // Dec 11 2026: one shared rule, main first then supportive, no cap
        var l = [P0.acts[0]];
        pats.slice(0, 2).forEach(function (p) { if (!l.some(function (x) { return x[0] === p.act[0]; })) l.push(p.act); });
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
      firstStep: (function () { var f = pats[0] ? { name: pats[0].act[0], line: pats[0].step } : { name: P0.acts[0][0], line: P0.step };
        return f.name === "Nervous System Recalibration Activation" ? { name: "Nervous System Expansion", line: f.line } : f; })(), // Dec 11 2026: Expansion before Recalibration
      guidance: pats.map(function (p) { return { pattern: p.name, line: p.step }; }),
      checkIn: (function () { var inds = indicatorsFor(a, primary, primary !== firstPick), pi = pats[0] && inds.filter(function (x) { return x.id === pats[0].ind; })[0]; return (pi || inds[0]).checkIn; })(),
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
    var Q2YOU = {"alive": "feel alive and light", "body_connected": "feel at home in your body", "breathe": "breathe easy", "calm_busy2": "feel calm, even when life is busy", "calm_respond": "respond calmly instead of snapping", "clear_head": "feel clear-headed and light", "decide": "make decisions with confidence", "do_nothing": "enjoy doing nothing", "energy_left": "have energy left for you at the end of the day", "energy_me": "have more energy for yourself", "enjoy_body": "enjoy being in your body", "enjoy_life": "enjoy your life instead of managing it", "enough": "feel good enough as you are", "focus": "focus on what matters", "grounded": "feel grounded and steady", "happier": "feel lighter and happier", "kind_self": "speak to yourself kindly", "let_go_all": "stop feeling responsible for everything", "let_go_ok": "let go without everything falling apart", "like_me": "feel like yourself again", "motivated": "feel motivated again", "my_needs": "make your needs a priority", "my_time": "have time that’s just yours", "no_crash": "do what you love without crashing", "no_guilt_want": "stop feeling guilty for wanting things", "no_whatif": "stop planning for every what-if", "not_measure": "stop measuring your day by what you got done", "notice_needs": "notice what you need", "own_value": "trust your own value", "pass_through": "have feelings that pass without taking over your day", "present_love": "be more present with the people you love", "present_now": "be present instead of on autopilot", "quiet_mind": "have a quiet mind", "relax_ok": "relax without waiting for something to go wrong", "rest_noguilt": "rest without guilt", "safe_settled": "feel safe and settled in your body", "share_load": "share the load", "sleep_quiet": "fall asleep without your thoughts racing", "steady_change": "feel steady when things change", "steady_em": "feel steady in your emotions", "switch_off": "switch off at the end of the day", "trust_help": "trust others to help", "understand": "understand what you’re feeling", "wake_energy": "wake up with energy", "wake_rested": "wake up rested"}; // "You’d love to …" lines, written in the second person so they read naturally
  root.RH_MB = { q2you: function (id) { return Q2YOU[id] || ""; }, INFL: INFL, RATING: RATING, zoomOpts: zoomOpts, zoomPicked: zoomPicked, linkFor: linkFor, influenceProfile: influenceProfile, intentOpts: intentOpts, intentChanged: intentChanged, W: W, SUBS: SUBS, ORDER: ORDER, OUTSIDE: OUTSIDE, Q1: Q1, Q2: Q2, PATTERNS: PATTERNS, CONNECT: CONNECT, patternState: patternState, refineNeeded: refineNeeded,
    options: options, result: result, suggestion: suggestion, indicatorsFor: function (a) { var r = compute(a, "mb_connect"), f = primaryOf(a, r.scores), sg = suggestion(a), yes = sg && sel(a, "mb_confirm")[0] === "yes"; return indicatorsFor(a, yes ? sg : f, !!yes); },
    indicatorById: indicatorById, indicatorsForIntent: function (a) { var o = intentOpts(a), s = sel(a, "mb_intent")[0], k = null; o.forEach(function (x) { if (x.id === s) k = x.key; }); return k ? indicatorsFor(a, k, true) : []; }, q2: function (id) { return find(Q2ALL, id); }, q1: q1Opt,
    universal: [{ id: "u_body", label: "Body", low: "Very tense or uncomfortable", high: "At ease and comfortable" },
      { id: "u_mind", label: "Mind", low: "Overwhelmed or scattered", high: "Clear and focused" },
      { id: "u_emotions", label: "Emotions", low: "Emotionally distressed", high: "Emotionally at ease" }] };
  root.RH_ENGINES = root.RH_ENGINES || {}; root.RH_ENGINES["mind-body"] = root.RH_MB; // Dec 11 2026 (h): engine registry, so each path can have its own engine (see rf-sg.js)
})(typeof window !== "undefined" ? window : globalThis);
