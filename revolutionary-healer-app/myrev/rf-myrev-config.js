/* My Revolution initial assessment: the EDITABLE content and scoring (MY_REVOLUTION_ASSESSMENT, Phase 1).
 *
 * Everything a member reads in the assessment lives here, so Rachael can change wording, options, indicators
 * and scoring without touching the flow. Rules for edits:
 *   - Keep the five categories exactly as named (Mind & Body, Spiritual Gifts, Money & Receiving,
 *     Business & Impact, Energy & Frequency). Ids are what is saved, so do not rename an id.
 *   - Each option can carry "themes". Themes are how answers (and the member's own written words)
 *     steer later questions, indicators and connected patterns. Theme ids must exist in THEMES.
 *   - Plain, warm, feel-first words. No italics in copy, never the word "sticky", no fitness words.
 * Scoring is described in SCORING below and applied in public/rf-myrev.js.
 * Loaded in the browser only when MY_REVOLUTION_ASSESSMENT allows the member; also readable by node tests.
 */
(function (root, factory) {
  var cfg = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = cfg;
  if (root && root.document) root.RF_MYREV_CONFIG = cfg;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  var CATEGORIES = [
    { id: "mind-body", name: "Mind & Body", img: "assets/sections/sec-mind-body.jpg", line: "Feel calmer and more rested.", themes: ["calm", "rest", "body"] },
    { id: "spiritual-gifts", name: "Spiritual Gifts", img: "assets/sections/sec-gifts.jpg", line: "Deepen my spiritual connection.", themes: ["intuition", "confidence"] },
    { id: "money-receiving", name: "Money & Receiving", img: "assets/sections/sec-money.jpg", line: "Improve my relationship with money.", themes: ["money", "receiving", "worth"] },
    { id: "business-impact", name: "Business & Impact", img: "assets/sections/sec-vis.jpg", line: "Be seen and paid well for my work.", themes: ["visibility", "clients", "confidence"] },
    { id: "energy-frequency", name: "Energy & Frequency", img: "assets/sections/sec-energy.jpg", line: "Feel grounded and connected to myself.", themes: ["boundaries", "drained"] }
  ];

  // Theme id -> words that point to it in anything the member types. Lower case, partial words are fine.
  var THEMES = {
    visibility: { label: "Being seen", words: ["visib", "be seen", "being seen", "post", "video", "go live", "going live", "instagram", "social media", "show up", "hide", "hiding", "invisible"] },
    clients: { label: "Aligned clients", words: ["client", "customer", "booked", "booking", "sales", "sell", "launch", "offer", "business"] },
    confidence: { label: "Confidence", words: ["confiden", "doubt", "imposter", "impostor", "not good enough", "believe in myself", "second guess", "second-guess"] },
    judgment: { label: "Fear of judgment", words: ["judg", "critic", "what people think", "what others think", "weird", "reject", "laugh at"] },
    money: { label: "Money", words: ["money", "debt", "bill", "income", "financ", "broke", "rent", "mortgage", "$", "afford", "paycheck", "savings"] },
    receiving: { label: "Receiving", words: ["receiv", "let it in", "gift", "compliment", "accept"] },
    worth: { label: "Feeling worthy", words: ["worth", "deserve", "enough", "undercharg", "value myself", "guilt"] },
    support: { label: "Receiving support", words: ["alone", "support", "ask for help", "help me", "husband", "partner", "spouse", "nobody helps", "on my own"] },
    boundaries: { label: "Emotional boundaries", words: ["boundar", "people pleas", "people-pleas", "say no", "absorb", "other people", "empath", "soak up", "everyone else", "what’s mine", "what is mine"] },
    drained: { label: "Low energy", words: ["tired", "exhaust", "drain", "burn", "fatigue", "no energy", "deplet", "heavy", "worn out"] },
    calm: { label: "A calmer mind", words: ["anxi", "worry", "overthink", "racing", "stress", "panic", "calm", "peace", "overwhelm", "nervous"] },
    rest: { label: "Real rest", words: ["sleep", "insomnia", "rest", "wake up", "awake at night"] },
    body: { label: "Ease in the body", words: ["body", "pain", "tension", "tense", "shoulder", "stomach", "chest", "headache"] },
    intuition: { label: "Trusting your inner knowing", words: ["intuit", "sense", "gut", "psychic", "vision", "channel", "guidance", "messages", "spirit", "gifts", "clair"] },
    purpose: { label: "Purpose", words: ["purpose", "calling", "mission", "meant to", "impact", "reach more"] },
    joy: { label: "Joy", words: ["joy", "fun", "happy", "light", "play", "laugh"] },
    stuck: { label: "Feeling stuck", words: ["stuck", "same thing", "repeat", "loop", "pattern", "again and again", "keeps happening"] },
    tried: { label: "Tried before", words: ["tried everything", "tried so many", "nothing works", "tried it all", "tried before"] },
    relationships: { label: "Relationships", words: ["relationship", "marriage", "kids", "mother", "mom", "friend", "family"] }
  };

  // Questions. type: single | multi | sliders. stage: 1-4 (Stage 5 is the reveal you build together).
  // options: shared list; byCategory: list per primary category id. writeIn: show "Or tell me what would fit you better…".
  // skipIfThemes: skip when the member already told us this (in their own words or picks), so nothing repeats.
  var QUESTIONS = [
    // Dec 9 2026: opening Section 1 "Getting to Know You" (Rachael). Quick, simple, about 4 options.
    { id: "ky_name", stage: 1, ky: true, type: "text", prompt: "First, what should we call you?", sub: "Let’s make this journey personal." },
    { id: "ky_gender", stage: 1, ky: true, type: "single", prompt: "Are you male or female?", options: [
        { id: "female", label: "Female" }, { id: "male", label: "Male" } ], tiles: true },
    { id: "ky_age", stage: 1, ky: true, type: "single", chips: true, prompt: "How old are you?", options: [
        { id: "18_24", label: "18–24" }, { id: "25_34", label: "25–34" }, { id: "35_44", label: "35–44" },
        { id: "45_54", label: "45–54" }, { id: "55_69", label: "55–69" }, { id: "70_plus", label: "70 and over" } ] },
    { id: "ky_wellbeing", stage: 1, ky: true, type: "single", prompt: "How long have you been focusing on your personal wellbeing?", options: [
        { id: "starting", label: "Just getting started" }, { id: "y1_5", label: "1–5 years" },
        { id: "y5_10", label: "5–10 years" },
        { id: "y10_15", label: "10–15 years" }, { id: "y15_20", label: "15–20 years" } ], chips: true },
    { id: "ky_meditate", stage: 1, ky: true, type: "single", prompt: "How often do you meditate?", options: [
        { id: "daily", label: "Daily" }, { id: "weekly", label: "A few times a week" },
        { id: "sometimes", label: "Every now and then" }, { id: "none", label: "I don’t currently meditate" } ] },
    { id: "s1_area", stage: 1, type: "multi", multiArea: true, prompt: "What would you love to transform?", sub: "Select all that resonate with you.", source: "categories", other: { id: "other", label: "Something else?", line: "" } },
    { id: "s1_primary", stage: 1, type: "single", source: "pickedCategories", prompt: "If we could transform one of these areas first, which would make the biggest difference in your life?" },
    // Dec 10 2026: Mind & Body rebuilt from Rachael's brief. Answer sets come from rf-mb.js (dyn: true). Only shown when Mind & Body is the primary area.
    { id: "mb_struggle", stage: 1, mb: true, dyn: true, grid2: true, type: "multi", max: 2, strictMax: true, prompt: "What are you most ready to change in your mind and body?", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_more", stage: 1, mb: true, dyn: true, type: "multi", max: 2, strictMax: true, lead: "Imagine feeling like yourself again.", prompt: "If this changed, what would you love to feel instead?", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_why", stage: 1, mb: true, dyn: true, type: "multi", max: 2, strictMax: true, prompt: "Why does this matter to you right now?", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_when", stage: 2, mb: true, dyn: true, type: "multi", max: 2, strictMax: true, prompt: "When does this show up most for you?", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_respond", stage: 2, mb: true, dyn: true, type: "multi", max: 2, strictMax: true, prompt: "When it happens, what do you usually do?", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_hard", stage: 2, mb: true, dyn: true, type: "multi", max: 2, strictMax: true, prompt: "What feels hardest about changing this?", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_patterns", stage: 2, mb: true, dyn: true, type: "patterns", lead: "Here’s what we’re noticing.", prompt: "Do these sound like you?", sub: "Tell us what feels true. “Not really” is a fine answer." },
    { id: "mb_confirm", stage: 2, mb: true, dyn: true, type: "single", prompt: "Does this feel right?", sub: "You can keep your first focus. There’s no wrong answer." },

    { id: "s1_change", stage: 1, type: "multi", max: 3, prompt: "When it comes to {area}, what do you want to change most?", sub: "Pick up to three.", writeIn: true,
      byCategory: {
        "mind-body": [
          { id: "racing", label: "My mind races and won’t switch off", themes: ["calm"], goal: "Quiet my mind and feel calm inside" },
          { id: "wired", label: "My body feels tense or wired", themes: ["body", "calm"], goal: "Feel safe and at ease in my body" },
          { id: "tired", label: "I’m tired even after I rest", themes: ["drained", "rest"], goal: "Wake up rested and have energy for my day" },
          { id: "overwhelm", label: "I get overwhelmed fast", themes: ["calm"], goal: "Stay steady when life gets full" },
          { id: "home", label: "I don’t feel at home in my body", themes: ["body"], goal: "Feel at home in my body" }
        ],
        "spiritual-gifts": [
          { id: "doubt", label: "I second-guess what I sense", themes: ["intuition", "confidence"], goal: "Trust what I sense and act on it" },
          { id: "connection", label: "I want a clearer connection", themes: ["intuition"], goal: "Feel a clear, steady connection" },
          { id: "share", label: "I’m scared to share what I receive", themes: ["visibility", "judgment"], goal: "Share what I receive without fear" },
          { id: "unknown", label: "I don’t know what my gifts are yet", themes: ["purpose", "intuition"], goal: "Know my gifts and how to use them" },
          { id: "clients", label: "I want to use my gifts with clients", themes: ["clients", "intuition"], goal: "Use my gifts with the people I’m meant to help" }
        ],
        "money-receiving": [
          { id: "slips", label: "Money comes in and goes right out", themes: ["money"], goal: "Let money come in and stay" },
          { id: "guilt", label: "I feel guilty receiving", themes: ["receiving", "worth"], goal: "Receive without guilt" },
          { id: "undercharge", label: "I undercharge or give too much", themes: ["worth", "money"], goal: "Charge what I’m worth and feel good about it" },
          { id: "worry", label: "I worry about money a lot", themes: ["money", "calm"], goal: "Feel calm and safe around money" },
          { id: "help", label: "It’s hard to accept help or gifts", themes: ["receiving", "support"], goal: "Let people help me and say thank you" }
        ],
        "business-impact": [
          { id: "visible", label: "I want to be more visible", themes: ["visibility"], goal: "Show up and be seen in my business" },
          { id: "aligned", label: "I want more aligned clients", themes: ["clients"], goal: "Attract clients who are right for me" },
          { id: "hide", label: "I hide when it’s time to sell", themes: ["visibility", "judgment", "clients"], goal: "Talk about my offers with ease" },
          { id: "reach", label: "I want my work to reach more people", themes: ["purpose", "visibility"], goal: "Reach more of the people I’m here to help" },
          { id: "offer", label: "I’m not sure what to offer", themes: ["purpose", "clients"], goal: "Know what to offer and stand behind it" }
        ],
        "energy-frequency": [
          { id: "soak", label: "I soak up other people’s moods", themes: ["boundaries"], goal: "Feel other people without carrying them" },
          { id: "drained", label: "I feel drained after being with people", themes: ["drained", "boundaries"], goal: "Leave a room still feeling like me" },
          { id: "lose", label: "I lose myself in what others need", themes: ["boundaries", "worth"], goal: "Stay connected to me while I care for others" },
          { id: "mine", label: "I can’t tell what’s mine and what isn’t", themes: ["boundaries"], goal: "Know what’s mine and leave what isn’t" },
          { id: "drops", label: "My energy drops and I don’t know why", themes: ["drained"], goal: "Keep my energy steady through the day" }
        ]
      } },
    { id: "s1_instead", stage: 1, type: "multi", max: 3, prompt: "And what would you love to feel instead?", sub: "Pick up to three.", writeIn: true,
      options: [
        { id: "calm", label: "Calm and steady", themes: ["calm"] },
        { id: "trust", label: "Trusting myself", themes: ["intuition", "confidence"] },
        { id: "free", label: "Free and light", themes: ["joy"] },
        { id: "energy", label: "Energized", themes: ["drained"] },
        { id: "me", label: "Like myself again", themes: ["boundaries"] }
      ] },
    { id: "s1_why", stage: 1, type: "single", prompt: "What brought you here right now?", writeIn: true,
      options: [
        { id: "change", label: "Something has to change" },
        { id: "pattern", label: "A pattern keeps coming back", themes: ["stuck"] },
        { id: "ready", label: "I’m ready for more" },
        { id: "support", label: "I want support with this", themes: ["support"] },
        { id: "curious", label: "I’m curious where this goes" }
      ] },

    { id: "s2_pattern", stage: 2, type: "multi", max: 3, prompt: "Which of these keep happening for you?", sub: "Pick any that feel familiar.", writeIn: true,
      byCategory: {
        "mind-body": [
          { id: "night", label: "I can’t switch off at night", themes: ["rest", "calm"] },
          { id: "crash", label: "I push through until I crash", themes: ["drained"] },
          { id: "small", label: "Small things set me off", themes: ["calm"] },
          { id: "hold", label: "I hold stress in my body", themes: ["body"] },
          { id: "last", label: "I put myself last", themes: ["support", "worth"] }
        ],
        "spiritual-gifts": [
          { id: "hit", label: "I get a hit, then doubt it", themes: ["intuition", "confidence"] },
          { id: "ask", label: "I ask others before I trust me", themes: ["intuition", "confidence"] },
          { id: "quiet", label: "I go quiet so I don’t look weird", themes: ["judgment", "visibility"] },
          { id: "fog", label: "I feel foggy or blocked", themes: ["intuition"] },
          { id: "compare", label: "I compare my gifts to others", themes: ["confidence"] }
        ],
        "money-receiving": [
          { id: "bill", label: "A big bill shows up right after money comes in", themes: ["money"] },
          { id: "fine", label: "I say “it’s fine” when someone offers help", themes: ["receiving", "support"] },
          { id: "tight", label: "I feel tight when I check my account", themes: ["money", "calm"] },
          { id: "give", label: "I give more than I get back", themes: ["worth", "boundaries"] },
          { id: "wait", label: "I wait to spend on me", themes: ["worth"] }
        ],
        "business-impact": [
          { id: "post", label: "I plan to post, then don’t", themes: ["visibility"] },
          { id: "value", label: "I attract people who don’t value my work", themes: ["clients", "worth"] },
          { id: "launch", label: "I go quiet after a launch doesn’t land", themes: ["confidence", "judgment"] },
          { id: "busy", label: "I’m busy but not booked", themes: ["clients"] },
          { id: "compare", label: "I compare my business to others", themes: ["confidence"] }
        ],
        "energy-frequency": [
          { id: "mood", label: "I feel someone’s mood before they speak", themes: ["boundaries"] },
          { id: "alone", label: "I need hours alone to recover", themes: ["drained"] },
          { id: "yes", label: "I say yes when I mean no", themes: ["boundaries"] },
          { id: "heavy", label: "I feel heavy for no clear reason", themes: ["drained"] },
          { id: "carry", label: "I carry other people’s problems home", themes: ["boundaries"] }
        ]
      } },
    { id: "s2_block", stage: 2, type: "multi", max: 3, prompt: "What feels like it’s in the way?", sub: "Pick up to three.", writeIn: true,
      options: [
        { id: "trust", label: "I don’t fully trust myself", themes: ["confidence", "intuition"] },
        { id: "think", label: "I worry what people will think", themes: ["judgment"] },
        { id: "tired", label: "I’m too tired to change it", themes: ["drained"] },
        { id: "old", label: "Old beliefs I picked up young", themes: ["worth"] },
        { id: "alone", label: "I don’t have enough support", themes: ["support"] },
        { id: "start", label: "I don’t know where to start", themes: ["stuck"] }
      ] },
    { id: "s2_tried", stage: 2, type: "single", prompt: "Have you tried to change this before?", writeIn: true, skipIfThemes: ["tried"],
      options: [
        { id: "many", label: "Many times" },
        { id: "few", label: "A few times" },
        { id: "first", label: "This is my first real try" }
      ] },
    { id: "s2_affects", stage: 2, type: "multi", max: 3, prompt: "Where does it show up most in your life?", sub: "Pick up to three.", writeIn: true,
      options: [
        { id: "body", label: "How I feel in my body", themes: ["body"] },
        { id: "relationships", label: "My relationships", themes: ["relationships"] },
        { id: "money", label: "My money", themes: ["money"] },
        { id: "work", label: "My work", themes: ["clients"] },
        { id: "self", label: "How I see myself", themes: ["confidence"] },
        { id: "sleep", label: "My sleep", themes: ["rest"] }
      ] },
    { id: "s2_progress", stage: 2, type: "multi", max: 3, prompt: "How will you know it’s working?", sub: "Pick up to three.", writeIn: true,
      byCategory: {
        "mind-body": [
          { id: "sleep", label: "I fall asleep easier", checkIn: "How easy was it to fall asleep last night?", themes: ["rest"] },
          { id: "shoulders", label: "My shoulders drop during the day", checkIn: "Did your shoulders feel softer today?", themes: ["body"] },
          { id: "respond", label: "I respond instead of react", checkIn: "Did you respond, instead of react, today?", themes: ["calm"] },
          { id: "wake", label: "I wake up with energy", checkIn: "How much energy did you wake up with today?", themes: ["drained"] },
          { id: "home", label: "I feel at home in my body", checkIn: "Did you feel at home in your body today?", themes: ["body"] }
        ],
        "spiritual-gifts": [
          { id: "act", label: "I act on what I sense", checkIn: "Did you act on what you sensed today?", themes: ["intuition"] },
          { id: "share", label: "I share what I receive", checkIn: "Did you share what you received today?", themes: ["visibility"] },
          { id: "clear", label: "My connection feels clear", checkIn: "How clear did your connection feel today?", themes: ["intuition"] },
          { id: "self", label: "I stop asking everyone else first", checkIn: "Did you trust yourself first today?", themes: ["confidence"] },
          { id: "clients", label: "I use my gifts with clients", checkIn: "Did you use your gifts with someone today?", themes: ["clients"] }
        ],
        "money-receiving": [
          { id: "thanks", label: "I say thank you and let it in", checkIn: "Did you say thank you and let it in today?", themes: ["receiving"] },
          { id: "calm", label: "Money feels calm, not tight", checkIn: "How calm did money feel today?", themes: ["money", "calm"] },
          { id: "charge", label: "I charge what I’m worth", checkIn: "Did you stand by what you’re worth today?", themes: ["worth"] },
          { id: "help", label: "I accept help without guilt", checkIn: "Did you accept help without guilt today?", themes: ["support", "receiving"] },
          { id: "spend", label: "I spend on me with ease", checkIn: "Did you spend on yourself with ease today?", themes: ["worth"] }
        ],
        "business-impact": [
          { id: "show", label: "I post and show up without overthinking", checkIn: "Did you show up without overthinking today?", themes: ["visibility"] },
          { id: "find", label: "The right clients find me", checkIn: "Did you feel open to the right people finding you today?", themes: ["clients"] },
          { id: "talk", label: "I talk about my offer with ease", checkIn: "Did you talk about your offer with ease today?", themes: ["confidence"] },
          { id: "steady", label: "My income feels steady", checkIn: "How steady did your income feel today?", themes: ["money"] },
          { id: "reach", label: "My work reaches more people", checkIn: "Did you let your work be seen today?", themes: ["purpose"] }
        ],
        "energy-frequency": [
          { id: "mine", label: "I know what’s mine and what isn’t", checkIn: "Today, did you know what was yours and what wasn’t?", themes: ["boundaries"] },
          { id: "room", label: "I leave a room still feeling like me", checkIn: "Did you leave rooms still feeling like yourself today?", themes: ["boundaries"] },
          { id: "no", label: "I say no without guilt", checkIn: "Did you say no without guilt today?", themes: ["boundaries"] },
          { id: "steady", label: "My energy stays steady all day", checkIn: "How steady did your energy stay today?", themes: ["drained"] },
          { id: "peace", label: "I feel peaceful inside", checkIn: "How peaceful did you feel inside today?", themes: ["calm"] }
        ]
      } },

    { id: "s2_baseline", stage: 2, type: "sliders", source: "indicators", prompt: "Right now, how true are these for you?", sub: "1 is not at all. 5 is completely.", mbPrompt: "Where are you with these right now?", mbSub: "0 is not at all. 10 is completely." },
    { id: "s3_a", stage: 3, type: "sliders", prompt: "Lately, how are these for you?", sub: "1 is very low. 5 is wonderful.", mbPrompt: "And how are you feeling overall right now?", mbSub: "0 to 10. There are no wrong answers.",
      sliders: [
        { id: "energy", label: "Energy" },
        { id: "sleep", label: "Sleep" },
        { id: "emotional", label: "How you feel emotionally" },
        { id: "clarity", label: "A clear mind" }
      ] },
    { id: "s3_b", stage: 3, type: "sliders", prompt: "A few more.", sub: "1 is very low. 5 is wonderful.", writeIn: true,
      sliders: [
        { id: "motivation", label: "Motivation" },
        { id: "joy", label: "Joy" },
        { id: "confidence", label: "Confidence" },
        { id: "life", label: "Life overall" }
      ] },

    { id: "s4_connected", stage: 4, type: "multi", max: 3, source: "contributing", prompt: "Do any of these feel connected to what you want to change?", sub: "Only possibilities. Pick what fits, or none.", writeIn: true, allowNone: true },
    { id: "s4_first", stage: 4, type: "single", source: "chosenContributing", minChosen: 2, prompt: "If one of these eased, which would help most?" },
    // Mind & Body, Section 5: connecting the dots (answer sets from rf-mb.js)
    { id: "mb_zoom", stage: 4, mb: true, dyn: true, type: "multi", prompt: "Beyond what we’ve explored together, are there other areas of your life that you feel are influencing your current experience?", sub: "Pick any that feel true.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_link_1", stage: 4, mb: true, dyn: true, type: "multi", max: 2, prompt: "", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_rate_1", stage: 4, mb: true, dyn: true, type: "rate", rateOf: "mb_link_1", prompt: "How much do you feel this is influencing what you want to change?" },
    { id: "mb_link_2", stage: 4, mb: true, dyn: true, type: "multi", max: 2, prompt: "", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_rate_2", stage: 4, mb: true, dyn: true, type: "rate", rateOf: "mb_link_2", prompt: "How much do you feel this is influencing what you want to change?" },
    { id: "mb_link_3", stage: 4, mb: true, dyn: true, type: "multi", max: 2, prompt: "", sub: "Pick up to two.", other: { id: "other", label: "Something else", line: "Tell us more." } },
    { id: "mb_rate_3", stage: 4, mb: true, dyn: true, type: "rate", rateOf: "mb_link_3", prompt: "How much do you feel this is influencing what you want to change?" },
    { id: "mb_intent", stage: 4, mb: true, dyn: true, type: "single", prompt: "Of everything we’ve explored together, what feels most important to you to focus on moving forward?" },
    { id: "mb_rebase", stage: 4, mb: true, type: "sliders", source: "rebase", lead: "Thank you for choosing what matters most.", prompt: "Where are you with these right now?", sub: "0 is not at all, 10 is completely. Go with your first feeling." }
  ];

  // Indicators: the three things we watch for this Revolution. Picked by theme from what the member shared,
  // inside their primary category. Members can rename them on the reveal. statement = the slider line.
  var INDICATORS = {
    "mind-body": [
      { id: "calm-mind", label: "Calm mind", statement: "My mind feels calm.", themes: ["calm"] },
      { id: "rested", label: "Feeling rested", statement: "I feel rested.", themes: ["rest", "drained"] },
      { id: "body-ease", label: "Ease in my body", statement: "My body feels at ease.", themes: ["body"] },
      { id: "steady", label: "Steady emotions", statement: "I feel steady inside.", themes: ["calm"] },
      { id: "care", label: "Taking care of me", statement: "I take care of myself.", themes: ["support", "worth"] },
      { id: "present", label: "Feeling present", statement: "I feel present in my day.", themes: ["calm", "joy"] }
    ],
    "spiritual-gifts": [
      { id: "trust-sense", label: "Trusting what I sense", statement: "I trust what I sense.", themes: ["intuition", "confidence"] },
      { id: "clear-connection", label: "Clear connection", statement: "My connection feels clear.", themes: ["intuition"] },
      { id: "sharing", label: "Sharing my gifts", statement: "I share what I receive.", themes: ["visibility", "judgment"] },
      { id: "gift-confidence", label: "Confidence in my gifts", statement: "I feel confident in my gifts.", themes: ["confidence"] },
      { id: "guided", label: "Feeling guided", statement: "I feel guided.", themes: ["intuition", "purpose"] },
      { id: "gifts-with-others", label: "Using my gifts with others", statement: "I use my gifts with others.", themes: ["clients"] }
    ],
    "money-receiving": [
      { id: "receiving", label: "Openness to receiving", statement: "I feel open to receiving.", themes: ["receiving"] },
      { id: "financial-confidence", label: "Financial confidence", statement: "I feel confident with money.", themes: ["money", "confidence"] },
      { id: "accept-support", label: "Ability to accept support", statement: "I let others support me.", themes: ["support", "receiving"] },
      { id: "worthy", label: "Feeling worthy", statement: "I feel worthy of more.", themes: ["worth"] },
      { id: "money-calm", label: "Calm around money", statement: "I feel calm around money.", themes: ["money", "calm"] },
      { id: "charging", label: "Charging with ease", statement: "I charge with ease.", themes: ["worth", "clients"] }
    ],
    "business-impact": [
      { id: "visible", label: "Being visible", statement: "I show up and let myself be seen.", themes: ["visibility"] },
      { id: "aligned-clients", label: "Attracting aligned clients", statement: "The right clients are finding me.", themes: ["clients"] },
      { id: "work-confidence", label: "Confidence in my work", statement: "I feel confident in my work.", themes: ["confidence"] },
      { id: "offer-ease", label: "Ease talking about my offer", statement: "I talk about my offer with ease.", themes: ["clients", "judgment"] },
      { id: "steady-income", label: "Steady income", statement: "My income feels steady.", themes: ["money"] },
      { id: "reach", label: "Reaching more people", statement: "My work reaches the people it’s for.", themes: ["purpose", "visibility"] }
    ],
    "energy-frequency": [
      { id: "self-connection", label: "Connection to self", statement: "I feel connected to myself.", themes: ["boundaries", "intuition"] },
      { id: "emotional-boundaries", label: "Emotional boundaries", statement: "I hold my emotional boundaries.", themes: ["boundaries"] },
      { id: "inner-peace", label: "Inner peace", statement: "I feel peace inside.", themes: ["calm"] },
      { id: "steady-energy", label: "Steady energy", statement: "My energy feels steady.", themes: ["drained"] },
      { id: "whats-mine", label: "Knowing what’s mine", statement: "I know what’s mine and what isn’t.", themes: ["boundaries"] },
      { id: "me-with-others", label: "Feeling like me around others", statement: "I still feel like me around others.", themes: ["boundaries", "judgment"] }
    ]
  };

  // Contributing patterns offered in Stage 4. Shown only when outside the primary category, ranked by theme.
  var CONTRIBUTING = [
    { id: "visibility", label: "Being seen feels risky", category: "business-impact", themes: ["visibility", "judgment"] },
    { id: "confidence", label: "Doubting yourself", category: "business-impact", themes: ["confidence"] },
    { id: "judgment", label: "Fear of judgment", category: "business-impact", themes: ["judgment"] },
    { id: "receiving-support", label: "Letting others support you", category: "money-receiving", themes: ["support", "receiving"] },
    { id: "money", label: "Money worries in the background", category: "money-receiving", themes: ["money"] },
    { id: "worth", label: "Feeling you deserve good things", category: "money-receiving", themes: ["worth", "receiving"] },
    { id: "boundaries", label: "Holding emotional boundaries", category: "energy-frequency", themes: ["boundaries"] },
    { id: "low-energy", label: "Running low on energy", category: "energy-frequency", themes: ["drained"] },
    { id: "inner-knowing", label: "Trusting your inner knowing", category: "spiritual-gifts", themes: ["intuition"] },
    { id: "busy-mind", label: "A busy, worried mind", category: "mind-body", themes: ["calm"] },
    { id: "rest", label: "Not enough real rest", category: "mind-body", themes: ["rest", "drained"] },
    { id: "body-stress", label: "Stress held in your body", category: "mind-body", themes: ["body"] }
  ];

  // Revolution names (editable on the reveal). First match on the strongest theme inside the category wins.
  var NAMES = {
    "mind-body": [["calm", "Calm Mind, Steady Body"], ["rest", "Rested and Restored"], ["body", "At Home in My Body"], ["", "Calm Mind, Steady Body"]],
    "spiritual-gifts": [["visibility", "Sharing My Gifts"], ["clients", "Gifts in Action"], ["intuition", "Trusting My Gifts"], ["", "Trusting My Gifts"]],
    "money-receiving": [["receiving", "Open to Receive"], ["worth", "Worthy of More"], ["money", "Money Ease"], ["", "Open to Receive"]],
    "business-impact": [["visibility", "Seen and Chosen"], ["clients", "Aligned Clients"], ["purpose", "Wider Reach"], ["", "Aligned Business"]],
    "energy-frequency": [["boundaries", "Energy Sovereignty"], ["drained", "Steady Energy"], ["", "Energy Sovereignty"]]
  };

  var COPY = {
    existingWelcome: { title: "Welcome to your next chapter.", body: "Revolutionary Healer just got more personal. Together, we’re going to create a Revolution designed specifically for you." },
    consent: { title: "Can I look back at what you’ve shared?", body: "Your Gap Scans, chats, patterns and goals. You’ll see what I find, and you decide what stays.", yes: "Yes, look back", no: "Start fresh", later: "Not now" },
    insights: { title: "Here’s what I noticed.", sub: "Keep what fits. Change or leave out the rest.", none: "I didn’t find much to go on yet. That’s okay. We’ll start fresh together.", keep: "Yes, that’s me", change: "Change it", leave: "Leave it out" },
    newIntro: { title: "This is your Revolution.", body: "Tell me what you want to change. We’ll build your path together, one answer at a time.", note: "About 5 minutes. You can stop and come back anytime.", go: "Begin", later: "Not now" },
    resume: { title: "Welcome back.", body: "You were partway through. Pick up where you left off?", go: "Continue", restart: "Start over" },
    writeIn: "Or tell me what would fit you better…",
    notSure: "Not sure",
    next: "Continue",
    exit: "Save and finish later",
    transitions: {
      1: { title: "We’ve found your direction.", body: "Now that we know what you want to change, let’s go a little deeper into what that transformation means to you." },
      2: { title: "Your Revolution is taking shape.", body: "Now let’s explore how you’re experiencing life as a whole." },
      3: { title: "We’re connecting the dots.", body: "Just a few more questions to help us personalize your Revolution." },
      4: { title: "Your Revolution is ready to be revealed.", body: "" }
    },
    confidence: { title: "Your transformation is within reach.", body: "Based on what you’ve shared, we’re recommending {date} as your transformation milestone.", caption: "A possible path, not a promise.", go: "Reveal My Revolution" },
    reveal: { title: "This is your Revolution.", sub: "Tap anything below to make it yours.", begin: "Begin My Revolution", refine: "Refine My Revolution", done: "Done", start: "Your starting point", date: "Your milestone", watch: "We’ll watch these, and check in on them each day.", checkIn: "Daily check-in" },
    date: { title: "Your milestone date", body: "Pick the day you want to work toward. It’s a milestone, not a deadline.", keep: "Use this date", reset: "Go back to {date}" }
  };

  // Scoring (editable). All percentages come from the member's own ratings, never from a guess.
  var SCORING = {
    scale: 5,                  // ratings run 1..scale (tap-a-number, Dec 9 2026)
    sliderStart: null,         // sliders start unset; never record a default score
    primary: "average",       // Starting point % = average of the three indicator ratings x 10
    holistic: "average",      // Well-being % = average of the Stage 3 ratings x 10 (kept separate from the Revolution)
    contributing: { picked: 3, themeHit: 1, max: 3 }, // weight for a Stage 4 pick, per matching theme, how many to keep
    indicatorThemeWeight: { picked: 2, writeIn: 2, insight: 1 } // how strongly each source steers which indicators are chosen
  };

  return { version: 1, defaultDays: 90, CATEGORIES: CATEGORIES, THEMES: THEMES, QUESTIONS: QUESTIONS, INDICATORS: INDICATORS, CONTRIBUTING: CONTRIBUTING, NAMES: NAMES, COPY: COPY, SCORING: SCORING };
});
