/* Spiritual Gifts engine (Dec 11 2026, Rachael's approved draft). Mock-up only.
   Same engine as Mind & Body (rf-mb.js): same screens, same shared questions, same points (+5 / +3 / +1 / +5).
   Only the answers change. Six hidden subcategories, SG-01 to SG-06, in Rachael's order.
   Scores are always recalculated from the saved answers. Codes and subcategory names are never shown to members.
   Registered as RH_ENGINES["spiritual-gifts"]; rf-myrev.js points RH_MB at the engine that matches the member's main area. */
(function (root) {
  "use strict";
  var W = { explicit: 5, strong: 3, support: 1, confirm: 5, typed: 1.5, confirmGap: 1 };
  var CAT = "spiritual-gifts", CATNAME = "Spiritual Gifts", OWN = "spirit";

  // ---------- the six subcategories ----------
  var SUBS = {
    "SG-01": { name: "Activating Spiritual Gifts", legacy: "", q1: "g_open", title: "Your Gifts, Open and Growing",
      focus: "Your focus is opening the gifts you already have, and using them with confidence.",
      heart: "gifts that haven’t opened yet", words: ["gift", "open", "activate", "awaken", "develop", "sense", "psychic", "clair"],
      acts: [["Activating Your Gifts Activation", "activating-your-gifts"], ["Third Eye Activation", "third-eye-activation"], ["Activating Your Channel To Spirit Activation", "activating-your-channel-to-spirit"], ["Clairvoyance Activation", "clairvoyance-activation"], ["Intuition Activation", "intuition-activation"]],
      step: "Take five quiet minutes, ask your gifts to show you one small thing, and write down whatever comes.",
      ind: [["ind_open", "Feeling my gifts open up", "Closed", "Open", "Did you feel your gifts open up today?"],
            ["ind_use_conf", "Using my gifts with confidence", "Unsure", "Confident", "Did you use your gifts with confidence today?"],
            ["ind_clear", "Sensing clearly", "Faint", "Clear", "How clear were the things you sensed today?"]] },
    "SG-02": { name: "Trusting Your Spiritual Gifts", legacy: "", q1: "g_doubt", title: "Trusting What You Know",
      focus: "Your focus is trusting what you sense the first time, without talking yourself out of it.",
      heart: "doubting what you sense", words: ["doubt", "trust", "second-guess", "sure", "proof", "confirm"],
      acts: [["Intuition Activation", "intuition-activation"], ["Removing the Frequency of Doubt", "gap-method-wayshower"], ["Activating Your Gifts Activation", "activating-your-gifts"], ["Lifting You Higher Activation: Raise your Vibration Above The Matrix Frequencies", "lifting-you-higher-activation"]],
      step: "The next time you get a first feeling today, write it down before you think it over.",
      ind: [["ind_trust_sense", "Trusting what I sense", "Doubting", "Trusting", "Did you trust what you sensed today?"],
            ["ind_first_feel", "Acting on my first feeling", "Overthinking it", "Following it", "Did you act on your first feeling today?"],
            ["ind_sure", "Feeling sure about what I receive", "Not sure", "Sure", "How sure did you feel about what you received today?"]] },
    "SG-03": { name: "Discernment & Sovereignty", legacy: "", q1: "g_whose", title: "Sure of Your Own Voice",
      focus: "Your focus is knowing which guidance is truly yours, and staying in charge of your own path.",
      heart: "not knowing whose guidance to trust", words: ["discern", "sovereign", "whose voice", "opinions", "my power", "noise"],
      acts: [["Protection & Shielding Activation", "protection-shielding"], ["Clearing Activation", "clearing-activation"], ["Lifting You Higher Activation: Raise your Vibration Above The Matrix Frequencies", "lifting-you-higher-activation"], ["Power Activation", "power-activation"]],
      step: "Before you ask anyone today, ask yourself first and write down what you hear.",
      ind: [["ind_know_mine", "Knowing which guidance is mine", "Mixed up", "Clear", "Did you know which guidance was yours today?"],
            ["ind_self_first", "Listening to myself first", "Others first", "Me first", "Did you listen to yourself before asking anyone else today?"],
            ["ind_tell_worry", "Telling guidance from worry", "Can’t tell", "Can tell", "Could you tell guidance from worry today?"]] },
    "SG-04": { name: "Strengthening Your Connection to God", legacy: "", q1: "g_far", title: "Close to God Again",
      focus: "Your focus is feeling God close and supported, in your own way.",
      heart: "feeling far from God", words: ["god", "pray", "faith", "spirit", "close", "far", "alone", "guide", "angel"],
      acts: [["Activating Your Channel To Spirit Activation", "activating-your-channel-to-spirit"], ["Light Frequency Activation: Increase your Light and Shine Like the Sun!", "light-frequency-activation"], ["Remembrance Activation", "remembrance-activation"], ["Intuition Activation", "intuition-activation"]],
      step: "Take three quiet minutes today to say hello to God, in your own words.",
      ind: [["ind_close", "Feeling close to God or Spirit", "Far away", "Close", "Did you feel close to God or Spirit today?"],
            ["ind_supported", "Feeling supported", "Alone", "Supported", "Did you feel supported today?"],
            ["ind_make_time", "Making time to connect", "None", "Every day", "Did you make time to connect today?"]] },
    "SG-05": { name: "Remembering Your Soul’s Purpose", legacy: "", q1: "g_why", title: "Remembering Why You’re Here",
      focus: "Your focus is remembering why you’re here, and feeling clear on your next step.",
      heart: "wondering why you’re here", words: ["purpose", "why i’m here", "why i'm here", "mission", "path", "meant", "calling", "lost", "soul"],
      acts: [["Remembrance Activation", "remembrance-activation"], ["Creator Within Activation", "creator-within-activation"], ["Timeline Collapse Activation", "timeline-collapse-activation"], ["Impact Vibe Booster", "impact-vibe-booster"]],
      step: "Tonight, write down three times you felt most like yourself.",
      ind: [["ind_purpose_clear", "Feeling clear on my purpose", "Lost", "Clear", "How clear did your purpose feel today?"],
            ["ind_next_step", "Knowing my next step", "No idea", "I know", "Did you know your next step today?"],
            ["ind_true_self", "Feeling like my true self", "Not myself", "Fully myself", "Did you feel like your true self today?"]] },
    "SG-06": { name: "Spiritual Integration & Expression", legacy: "", q1: "g_every", title: "Living Your Gifts Every Day",
      focus: "Your focus is living and sharing your gifts in everyday life, without hiding.",
      heart: "keeping your gifts apart from everyday life", words: ["share", "speak", "hide", "everyday", "visible", "clients", "balance"],
      acts: [["Creator Within Activation", "creator-within-activation"], ["Clairvoyance Activation", "clairvoyance-activation"], ["Throat Chakra Activation", "throat-chakra-activation"], ["Embodiment Activation", "embodiment-activation"], ["Expansion Activation", "expansion-activation"]],
      step: "Share one small thing you sensed with someone safe today.",
      ind: [["ind_together", "Living my gifts in everyday life", "Separate", "Together", "Did your gifts feel like part of your day today?"],
            ["ind_share", "Sharing what I receive", "Holding back", "Sharing freely", "Did you share something you received today?"],
            ["ind_myself_others", "Feeling like myself around others", "Hiding", "Myself", "Did you feel like yourself around other people today?"]] }
  };
  var ORDER = Object.keys(SUBS);
  var OUTSIDE = {}; // Spiritual Gifts answers point only to the six; other areas are handled by the Section 5 influence profile
  var S = { ac: "SG-01", tr: "SG-02", di: "SG-03", co: "SG-04", pu: "SG-05", ex: "SG-06" };
  function P(o) { var r = {}; Object.keys(o).forEach(function (k) { r[S[k] || k] = o[k]; }); return r; }

  // ---------- Section 2 ----------
  var Q1 = [
    { id: "g_open", label: "Gifts I haven’t opened yet", sub: S.ac, say: "ready to open gifts that haven’t woken up yet", title: "Let’s open what’s already yours.", cine: "Gifts waiting to open" },
    { id: "g_doubt", label: "Doubting what I sense", sub: S.tr, say: "doubting what you sense", title: "Let’s help you trust what you know.", cine: "Doubting what you sense" },
    { id: "g_whose", label: "Unsure whose guidance to trust", sub: S.di, say: "unsure whose guidance to trust", title: "Let’s help you hear your own voice.", cine: "Unsure whose guidance to trust" },
    { id: "g_far", label: "Feeling far from God or Spirit", sub: S.co, say: "feeling far from God or Spirit", title: "Let’s help you feel supported again.", cine: "Feeling far from God" },
    { id: "g_why", label: "Wondering why I’m here", sub: S.pu, say: "wondering why you’re here", title: "Let’s help you remember why you’re here.", cine: "Wondering why you’re here" },
    { id: "g_every", label: "Not sure how to live my gifts every day", sub: S.ex, say: "not sure how to live your gifts every day", title: "Let’s make room for your gifts in your life.", cine: "Keeping your gifts apart" }
  ];
  function M(id, label, feel, ic, pts, kind) { return { id: id, label: label, feel: feel, ic: ic, pts: P(pts), kind: kind || "feel" }; }
  var Q2 = {
    g_open: [M("feel_wake", "To feel my gifts wake up", "open", "spark", { ac: 3 }), M("use_conf", "To use my gifts with confidence", "confident", "sun", { ac: 3, tr: 1 }, "life"),
      M("sense_clear", "To sense things clearly", "clear", "cloud", { ac: 3 }), M("spirit_thru", "To feel Spirit working through me", "connected", "wave", { ac: 3, co: 1 }),
      M("stop_hold", "To stop holding my gifts back", "free", "spark", { ac: 3, ex: 1 }, "life")],
    g_doubt: [M("trust_first", "To trust what I sense the first time", "sure", "spark", { tr: 3 }), M("stop_talk", "To stop talking myself out of what I know", "sure", "cloud", { tr: 3 }, "life"),
      M("feel_sure", "To feel sure about what I receive", "sure", "leaf", { tr: 3, di: 1 }), M("no_confirm", "To stop needing someone to confirm what I sense", "free", "heart", { tr: 3, di: 1 }, "life"),
      M("peace_gifts", "To feel at peace with my gifts", "at peace", "leaf", { tr: 3, ac: 1 })],
    g_whose: [M("know_mine", "To know which guidance is truly mine", "clear", "spark", { di: 3 }), M("tell_worry", "To tell guidance from my own worries", "clear", "cloud", { di: 3, tr: 1 }),
      M("own_power", "To stop handing my power to other people", "strong", "sun", { di: 3 }, "life"), M("free_believe", "To feel free to believe what’s true for me", "free", "wave", { di: 3, co: 1 }),
      M("say_no", "To say no to guidance that doesn’t feel right", "steady", "leaf", { di: 3, tr: 1 }, "life")],
    g_far: [M("god_close", "To feel God close again", "close", "heart", { co: 3 }), M("supported", "To feel supported, not alone", "supported", "heart", { co: 3 }),
      M("connect_easy", "To connect without it feeling forced", "at ease", "wave", { co: 3, ac: 1 }, "life"), M("being_guided", "To trust that I’m being guided", "guided", "spark", { co: 3, tr: 1 }),
      M("safe_faith", "To feel safe in my own faith", "safe", "leaf", { co: 3, di: 1 })],
    g_why: [M("remember_why", "To remember why I’m here", "clear", "spark", { pu: 3 }), M("life_meaning", "To feel my life has meaning", "purposeful", "sun", { pu: 3 }),
      M("next_step", "To know my next step", "clear", "spark", { pu: 3, tr: 1 }, "life"), M("true_self", "To feel like my true self again", "like yourself", "heart", { pu: 3, ex: 1 }),
      M("peace_path", "To feel at peace with my path", "at peace", "leaf", { pu: 3, co: 1 })],
    g_every: [M("live_daily", "To live my gifts in everyday life", "whole", "sun", { ex: 3 }, "life"), M("share_fearless", "To share what I receive without fear", "free", "spark", { ex: 3, tr: 1 }, "life"),
      M("speak_out", "To speak what I know out loud", "free", "wave", { ex: 3 }, "life"), M("be_myself", "To be myself around people who don’t get it", "like yourself", "heart", { ex: 3, di: 1 }, "life"),
      M("help_balanced", "To help others and still feel balanced", "balanced", "leaf", { ex: 3, pu: 1 }, "life")]
  };
  var WHY_BASE = [{ id: "tired_of", label: "I’m tired of feeling stuck with my gifts." }, { id: "family", label: "I want to show up for my family as my full self." },
    { id: "lost", label: "I feel like I’ve lost touch with who I am." }, { id: "enjoy", label: "I want to enjoy the gifts I’ve been given." }];
  var WHY_ADAPT = {
    g_open: ["why_more", "I know there’s more in me.", { ac: 1 }], g_doubt: ["why_trust", "I want to trust myself again.", { tr: 1 }],
    g_whose: ["why_voice", "I want to know my own voice.", { di: 1 }], g_far: ["why_close", "I miss feeling close to God.", { co: 1 }],
    g_why: ["why_path", "I want to feel like I’m on my path.", { pu: 1 }], g_every: ["why_real", "I want my gifts to be part of my real life.", { ex: 1 }]
  };

  // ---------- Section 3 (answers chosen by what they've shared so far) ----------
  function O(id, label, pts, pattern) { return { id: id, label: label, pts: P(pts), pattern: pattern || "" }; }
  var WHEN = [O("w_ask_guid", "When someone asks me for guidance", { ex: 3, tr: 1 }), O("w_second", "When I get a feeling and then second-guess it", { tr: 3 }),
    O("w_other_say", "When someone I respect tells me something different", { di: 3, tr: 1 }), O("w_pray", "When I sit down to pray or be still", { co: 3, ac: 1 }),
    O("w_unbelievers", "When I’m around people who don’t believe in this", { ex: 3, di: 1 }), O("w_hard_life", "When life gets hard and I can’t feel any guidance", { co: 3, di: 1 }),
    O("w_compare", "When I compare my gifts to someone else’s", { ac: 3, tr: 1 }), O("w_meant", "When I wonder what I’m meant to do", { pu: 3 }),
    O("w_opinions", "When I hear lots of opinions about what I should do", { di: 3 }), O("w_share", "When I’m about to share something I received", { ex: 3, tr: 1 }),
    O("w_cant_explain", "When I feel something but can’t explain it", { ac: 3, di: 1 }), O("w_time_passing", "When I feel like time is passing and I’m not doing what I came here to do", { pu: 3 }),
    O("w_all_day", "Most of my day", {})];
  var RESPOND = [O("r_talk_out", "I talk myself out of what I sensed", { tr: 3 }, "Talking myself out of it"), O("r_ask", "I ask other people what they think", { di: 3 }, "Asking everyone else first"),
    O("r_keep", "I keep it to myself", { ex: 3 }, "Holding my gifts back"), O("r_proof", "I look for a sign or someone to confirm it", { tr: 2, di: 1 }, "Waiting for proof"),
    O("r_compare", "I compare myself to people with stronger gifts", { ac: 3 }, "Comparing my gifts"), O("r_noise", "I get stuck on whether it’s guidance or just me", { di: 3 }, "Can’t tell guidance from noise"),
    O("r_pull_away", "I pull away from God or Spirit", { co: 3 }, "Feeling far from God"), O("r_expect", "I do what others expect and ignore what I feel", { di: 2, pu: 1 }, "Handing my power away"),
    O("r_busy", "I stay busy so I don’t have to face it", { pu: 2, co: 1 }, "Feeling off my path")];
  var HARD = [O("h_trust_self", "Trusting myself over other people’s opinions", { di: 3, tr: 1 }), O("h_believe_real", "Believing what I sense is real", { tr: 3 }),
    O("h_be_seen", "Letting myself be seen with my gifts", { ex: 3 }), O("h_quiet_time", "Making quiet time to listen", { co: 3, ac: 1 }),
    O("h_old_beliefs", "Letting go of old beliefs about my gifts or faith", { di: 3, co: 1 }), O("h_start", "Not knowing where to start", { ac: 3 }),
    O("h_guided", "Trusting that I’m being guided", { co: 3 }), O("h_meant", "Not knowing what I’m meant to do", { pu: 3 }),
    O("h_daily", "Fitting my gifts into my daily life", { ex: 3 }), O("h_worthy", "Believing I’m worthy of these gifts", { ac: 3, pu: 1 }),
    O("h_old_pattern", "Breaking a pattern I’ve lived with for years", { tr: 1 })];
  var DONT_KNOW = { id: "dont_know", label: "I don’t know yet", pts: {} };

  // ---------- Section 5 ----------
  var CONNECT = {
    "SG-01": "How open my gifts feel", "SG-02": "How much I trust what I sense", "SG-03": "Knowing whose guidance is mine",
    "SG-04": "How close I feel to God or Spirit", "SG-05": "Knowing why I’m here", "SG-06": "How my gifts fit into my everyday life"
  };
  // Recurring gift patterns (Dec 11 2026). Shown as "Do these sound like you?" and confirmed or rejected by the member.
  function PT(id, name, line, sub, from, ind, act, step, guide) { return { id: id, name: name, line: line, sub: S[sub] || sub, from: from, ind: ind, act: act, step: step, guide: guide }; }
  var PATTERNS = [
    PT("talk_out", "Talking myself out of it", "I get a feeling, then I argue myself out of it.", "tr",
      { r_talk_out: 3, w_second: 2, h_believe_real: 2, g_doubt: 3, trust_first: 2, stop_talk: 2, why_trust: 1 },
      "ind_first_feel", ["Intuition Activation", "intuition-activation"], "The next time you get a first feeling, write it down before you think it over.",
      "We’ll watch for trusting your first feeling."),
    PT("ask_first", "Asking everyone else first", "I ask other people what they think before I listen to myself.", "di",
      { r_ask: 3, h_trust_self: 2, w_opinions: 2, g_whose: 3, own_power: 2, why_voice: 1, w_other_say: 1 },
      "ind_self_first", ["Removing the Frequency of Doubt", "gap-method-wayshower"], "Before you ask anyone today, ask yourself first and write down what you hear.",
      "We’ll watch for listening to yourself first."),
    PT("hold_gifts", "Holding my gifts back", "I keep what I sense to myself, so no one thinks I’m strange.", "ex",
      { r_keep: 3, h_be_seen: 2, w_share: 2, stop_hold: 2, share_fearless: 2, speak_out: 1 },
      "ind_share", ["Creator Within Activation", "creator-within-activation"], "Share one small thing you sensed with someone safe.",
      "We’ll watch for sharing what you receive without fear."),
    PT("need_proof", "Waiting for proof", "I wait for a sign or for someone to confirm it before I believe it.", "tr",
      { r_proof: 3, no_confirm: 2, feel_sure: 1 },
      "ind_sure", ["Intuition Activation", "intuition-activation"], "Pick one small decision today and go with your first answer.",
      "We’ll watch for feeling sure about what you receive."),
    PT("compare_gifts", "Comparing my gifts", "I look at other people’s gifts and feel like mine aren’t enough.", "ac",
      { r_compare: 3, w_compare: 2, h_worthy: 2 },
      "ind_use_conf", ["Activating Your Gifts Activation", "activating-your-gifts"], "Write down one thing you sensed that turned out to be true.",
      "We’ll watch for feeling at ease with your own gifts."),
    PT("guid_noise", "Can’t tell guidance from noise", "When I try to listen, I can’t tell what’s guidance and what’s my own worry.", "di",
      { r_noise: 3, tell_worry: 2, w_cant_explain: 2, sense_clear: 1 },
      "ind_tell_worry", ["Activating Your Channel To Spirit Activation", "activating-your-channel-to-spirit"], "When a message comes, ask: does this feel calm and clear, or rushed and heavy? Write down the answer.",
      "We’ll watch for telling guidance from worry."),
    PT("far_god", "Feeling far from God", "I used to feel close to God or Spirit, and now it feels far away.", "co",
      { r_pull_away: 3, w_hard_life: 2, h_guided: 2, g_far: 3, god_close: 2, supported: 1, being_guided: 1, why_close: 2 },
      "ind_close", ["Activating Your Channel To Spirit Activation", "activating-your-channel-to-spirit"], "Take three quiet minutes to say hello to God, in your own words.",
      "We’ll watch for feeling close to God or Spirit."),
    PT("hand_power", "Handing my power away", "I let teachers, family or old beliefs decide what’s true for me.", "di",
      { r_expect: 3, h_old_beliefs: 2, own_power: 2, w_other_say: 1 },
      "ind_know_mine", ["Protection & Shielding Activation", "protection-shielding"], "Make one choice today without asking anyone first.",
      "We’ll watch for making your own choices."),
    PT("off_path", "Feeling off my path", "I feel like I’m meant for something, and I don’t know what.", "pu",
      { r_busy: 3, h_meant: 2, w_meant: 2, w_time_passing: 2, g_why: 3, remember_why: 2, next_step: 1, why_path: 2 },
      "ind_purpose_clear", ["Remembrance Activation", "remembrance-activation"], "Tonight, write down three times you felt most like yourself.",
      "We’ll watch for feeling clear on your path."),
    PT("keep_apart", "Keeping it separate", "My gifts feel like one world, and my everyday life feels like another.", "ex",
      { h_daily: 2, w_unbelievers: 2, be_myself: 2, g_every: 3, live_daily: 2, why_real: 2 },
      "ind_together", ["Creator Within Activation", "creator-within-activation"], "Do one small gifts practice in an ordinary moment, like asking a question while you make coffee.",
      "We’ll watch for your gifts feeling like part of your day.")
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
    if (!picks.length) return [Q2.g_open[0], Q2.g_doubt[0], Q2.g_whose[0], Q2.g_far[0], Q2.g_why[0]];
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
    if (!c.length) { var best = null; ORDER.forEach(function (k) { if (best == null || sc[k] > sc[best]) best = k; }); return best || S.ac; }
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

  // ---------- Section 5 (Dec 11 2026): zoom out, understand the connection, return to the intention ----------
  // Outside areas are stored as a backend influence profile only. They never assign a second path; they feed recommendations.
  var INFL = {
    money: { cat: "money-receiving", catName: "Money & Receiving", short: "money",
      variants: [
        { id: "money_receive", label: "Finding it hard to receive help, support or money", sub: "MR-02", name: "receiving help and support", when: function (c) { return c.indexOf("far_god") >= 0; } },
        { id: "money_worry", label: "Financial worries or uncertainty around money", sub: "MR-01", name: "financial worries" }],
      show: [{ id: "paid", label: "I doubt my gifts are worth being paid for", mb: "SG-02", pat: "talk_out" },
        { id: "hear", label: "Worry about money makes it hard to hear my guidance", mb: "SG-03", pat: "guid_noise" },
        { id: "pays", label: "I feel pulled toward whatever pays, not what feels right", mb: "SG-05", pat: "off_path" },
        { id: "free", label: "I give my gifts away for free, then feel drained", mb: "SG-06", pat: "hold_gifts" }] },
    energy: { cat: "energy-frequency", catName: "Energy & Frequency", short: "energy",
      variants: [
        { id: "energy_others", label: "Picking up other people’s energy, or struggling with boundaries", sub: "EF-01", name: "picking up other people’s energy", when: function (c, r) { return r.indexOf("guid_noise") < 0 && c.indexOf("guid_noise") >= 0; } },
        { id: "energy_ground", label: "Difficulty staying grounded or keeping my energetic boundaries", sub: "EF-04", name: "staying grounded" }],
      show: [{ id: "mine", label: "I can’t tell if what I feel is mine or someone else’s", mb: "SG-03", pat: "guid_noise" },
        { id: "drained", label: "I feel drained after using my gifts", mb: "SG-01", pat: "" },
        { id: "unsettled", label: "My body feels unsettled when I try to connect", mb: "SG-04", pat: "far_god" },
        { id: "take_on", label: "I take on other people’s feelings when I give guidance", mb: "SG-06", pat: "" }] },
    business: { cat: "business-impact", catName: "Business & Impact", short: "work",
      variants: [{ id: "biz", label: "Pressure around my business, work or being visible", sub: "", name: "pressure around your work" }],
      show: [{ id: "public", label: "I hold back from sharing my gifts publicly", mb: "SG-06", pat: "hold_gifts" },
        { id: "behind", label: "I compare myself to others who seem further along", mb: "SG-01", pat: "compare_gifts" },
        { id: "ready", label: "I wait until I feel ready, and that feeling never comes", mb: "SG-02", pat: "need_proof" },
        { id: "together", label: "It’s hard to bring my gifts and my work together", mb: "SG-06", pat: "keep_apart" }] },
    wellbeing: { cat: "mind-body", catName: "Mind & Body", short: "wellbeing",
      variants: [{ id: "wellbeing", label: "Other parts of my emotional or physical wellbeing", sub: "", name: "other parts of your wellbeing" }],
      show: [{ id: "ignore", label: "I feel it in my body when I ignore what I sense", mb: "SG-02", pat: "talk_out" },
        { id: "races", label: "My mind races when I try to be quiet and listen", mb: "SG-04", pat: "guid_noise" },
        { id: "mood", label: "My mood goes up and down with how connected I feel", mb: "SG-04", pat: "far_god" },
        { id: "hard_on_me", label: "I’m harder on myself than I’d like about my gifts", mb: "SG-02", pat: "compare_gifts" }] },
    spirit: { cat: "spiritual-gifts", catName: "Spiritual Gifts", short: "spirit",
      variants: [{ id: "spirit_own", label: "Other parts of my spiritual connection or gifts", sub: "", name: "other parts of your spiritual life" }],
      show: [{ id: "alone", label: "I feel like I’m carrying everything on my own", mb: "SG-04", pat: "far_god" },
        { id: "doubt", label: "I doubt what I feel or sense", mb: "SG-02", pat: "talk_out" },
        { id: "far", label: "I feel flat, or far away from myself", mb: "SG-05", pat: "off_path" },
        { id: "missing", label: "I feel unsettled, like something is missing", mb: "SG-05", pat: "off_path" }] }
  };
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
      v: "sg-2026-12-11", category: CAT, categoryName: CATNAME,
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
        P0.acts.slice(1).forEach(function (x) { if (!l.some(function (y) { return y[0] === x[0]; })) l.push(x); }); // Spiritual Gifts: every genuine fit for the focus, no cap (Rachael, Dec 11 2026)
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

  var Q2YOU = {"feel_wake": "feel your gifts wake up", "use_conf": "use your gifts with confidence", "sense_clear": "sense things clearly", "spirit_thru": "feel Spirit working through you", "stop_hold": "stop holding your gifts back",
    "trust_first": "trust what you sense the first time", "stop_talk": "stop talking yourself out of what you know", "feel_sure": "feel sure about what you receive", "no_confirm": "stop needing someone to confirm what you sense", "peace_gifts": "feel at peace with your gifts",
    "know_mine": "know which guidance is truly yours", "tell_worry": "tell guidance from your own worries", "own_power": "stop handing your power to other people", "free_believe": "feel free to believe what’s true for you", "say_no": "say no to guidance that doesn’t feel right",
    "god_close": "feel God close again", "supported": "feel supported, not alone", "connect_easy": "connect without it feeling forced", "being_guided": "trust that you’re being guided", "safe_faith": "feel safe in your own faith",
    "remember_why": "remember why you’re here", "life_meaning": "feel your life has meaning", "next_step": "know your next step", "true_self": "feel like your true self again", "peace_path": "feel at peace with your path",
    "live_daily": "live your gifts in everyday life", "share_fearless": "share what you receive without fear", "speak_out": "speak what you know out loud", "be_myself": "be yourself around people who don’t get it", "help_balanced": "help others and still feel balanced"};
  // Wording that differs from Mind & Body (everything else is word for word the same)
  var PROMPTS = { mb_struggle: "What are you most ready to change in your spiritual gifts?" };
  var API = { PROMPTS: PROMPTS, category: CAT, categoryName: CATNAME, q2you: function (id) { return Q2YOU[id] || ""; }, INFL: INFL, RATING: RATING, zoomOpts: zoomOpts, zoomPicked: zoomPicked, linkFor: linkFor, influenceProfile: influenceProfile, intentOpts: intentOpts, intentChanged: intentChanged, W: W, SUBS: SUBS, ORDER: ORDER, OUTSIDE: OUTSIDE, Q1: Q1, Q2: Q2, PATTERNS: PATTERNS, CONNECT: CONNECT, patternState: patternState, refineNeeded: refineNeeded,
    options: options, result: result, suggestion: suggestion, indicatorsFor: function (a) { var r = compute(a, "mb_connect"), f = primaryOf(a, r.scores), sg = suggestion(a), yes = sg && sel(a, "mb_confirm")[0] === "yes"; return indicatorsFor(a, yes ? sg : f, !!yes); },
    indicatorById: indicatorById, indicatorsForIntent: function (a) { var o = intentOpts(a), s = sel(a, "mb_intent")[0], k = null; o.forEach(function (x) { if (x.id === s) k = x.key; }); return k ? indicatorsFor(a, k, true) : []; }, q2: function (id) { return find(Q2ALL, id); }, q1: q1Opt,
    universal: [{ id: "u_body", label: "Body", low: "Very tense or uncomfortable", high: "At ease and comfortable" },
      { id: "u_mind", label: "Mind", low: "Overwhelmed or scattered", high: "Clear and focused" },
      { id: "u_emotions", label: "Emotions", low: "Emotionally distressed", high: "Emotionally at ease" }] };
  root.RH_ENGINES = root.RH_ENGINES || {}; root.RH_ENGINES[CAT] = API; root.RH_SG = API;
})(typeof window !== "undefined" ? window : globalThis);
