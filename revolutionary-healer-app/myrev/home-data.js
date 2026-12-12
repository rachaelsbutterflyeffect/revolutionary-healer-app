// Example data for the MOCK-UP only. Activation names are real names from the app's library.
window.RH = {
  START: "2026-12-07",
  PHASES: [
    {n:"Awareness", d:"Days 1–21", from:1, to:21, line:"Notice what’s really going on."},
    {n:"Clearing", d:"Days 22–45", from:22, to:45, line:"Let go of what’s been in the way."},
    {n:"Discernment", d:"Days 46–70", from:46, to:70, line:"Tell what’s yours from what isn’t."},
    {n:"Embodiment", d:"Days 71–90", from:71, to:90, line:"Live it in everyday moments."}
  ],
  ORDER: ["mind","gifts","money","energy","business"],
  CATS: {
    mind:{label:"Mind & Body", n:6, img:"assets/sections/sec-mind-body.jpg", pos:"62% 28%", name:"Calm Mind & Body",
      line:"Let my mind settle so my body can feel safe.",
      changing:"You’re noticing when your mind starts racing and finding it easier to come back to your body.",
      subs:[["Quiet my racing thoughts","So my mind can slow down when I need it to"],["Feel safe in my body","So I can relax without bracing"],["Rest and sleep better","So I wake up with something left"],["Stop replaying things","So the past stops taking up my day"]],
      qs:["My thoughts slow down when I want them to","My body feels safe and relaxed","I fall asleep without a struggle","I can let go of things I keep replaying","I stay calm in the middle of a busy day"],
      shift:["Settle","What would you let your mind put down tonight?"],
      acts:[["Slowing the Mind","slowing-the-mind",8],["Lifting Emotional Anxiety","lifting-emotional-anxiety",6],["Embodiment Activation","embodiment-activation",8],["Slowing the Mind","slowing-the-mind",8]],
      gap:"the thoughts you keep replaying", reflect:"Think of one moment today your mind raced.",
      week:"Letting your body feel safe",
      weeklyFocus:"Let your body feel safe, even when your mind wants to race.",
      why:["A calm place to begin.","Let your body feel safe.","This helps you choose more clearly.","This helps you hold it in everyday life."],
      rep:{start:"My mind was loud by the afternoon and I was tired before the day began.",
        recognized:"You’ve noticed the racing is strongest in the late afternoon, and that it eases most on evenings you do an activation.",
        chg:["You fell asleep faster on most nights this month.","You noticed a worry and let it go instead of replaying it for an hour."],
        working:"Busy mornings still pull you out of your body, and some nights the replaying still comes back.",
        next:"Keep the evening activation going, and try one short pause before the busiest part of your day."}},
    gifts:{label:"Gifts & Spirit", n:8, img:"assets/sections/sec-gifts.jpg", pos:"24% 22%", name:"Trust My Gifts",
      line:"Trust what I sense, without needing to prove it.",
      changing:"You’re noticing the moment doubt shows up after a clear sense, and choosing to trust yourself more often.",
      subs:[["Trust what I’m sensing","So I stop second-guessing the nudge"],["Open my channel to Spirit","So guidance is easier to receive"],["Stop doubting my gifts","So I can use them out loud"],["Use my gifts in real life","So they show up in my work and my family"]],
      qs:["I trust what I sense","I act on my intuition without needing proof","I feel connected to Spirit most days","I don’t talk myself out of my gifts","I feel safe being seen as gifted"],
      shift:["Trust","What did you already know before you could prove it?"],
      acts:[["Intuition Activation","intuition-activation",10],["Activating Your Channel To Spirit Activation","activating-your-channel-to-spirit",12],["Third Eye Activation","third-eye-activation",10],["Activating Your Gifts Activation","activating-your-gifts",12]],
      gap:"the nudges you talk yourself out of", reflect:"Think of one moment today you felt a nudge.",
      week:"Hearing it and trusting it",
      weeklyFocus:"Hear the nudge and trust it, even when you want proof.",
      why:["A calm place to begin.","This helps you trust what you already sense.","This helps you choose more clearly.","This helps you hold it in everyday life."],
      rep:{start:"I kept getting nudges and then explaining them away.",
        recognized:"You’ve noticed that doubt shows up right after you get a clear sense, and that you trust yourself most on mornings you start with an activation.",
        chg:["You followed a nudge this month and it turned out to be right.","You told one person what you actually sensed."],
        working:"You still hold back around people who don’t get this work, and doubt still shows up when you’re tired.",
        next:"Follow one small nudge a day, and write down what you sensed before you check it."}},
    money:{label:"Money & Receiving", n:9, img:"assets/sections/sec-money.jpg", pos:"82% 20%", name:"Receive With Ease",
      line:"Let myself receive, without bracing.",
      changing:"You’re noticing the tightening sooner, and finding it a little easier to stay open when money is in the room.",
      subs:[["Feel calm around money","So I stop bracing when it comes up"],["Let myself receive","So help and money can come in without guilt"],["Charge what I’m worth","So my prices feel true to me"],["Believe there’s enough","So I can rest without worrying"]],
      qs:["I feel calm when I think about money","I let myself receive without feeling I owe something back","I charge what I’m worth","I believe there is enough for me","I can rest without feeling guilty about money"],
      shift:["Receive","Where are you still bracing around money?"],
      acts:[["Nervous System Recalibration Activation","nervous-system-recalibration",10],["Prosperity Flow Activation","prosperity-flow-activation",5],["Wealth Frequency Activation","wealth-frequency-activation",10],["More Than Enough Activation","more-than-enough-activation",8]],
      gap:"the bracing you feel around money", reflect:"Think of one moment today money came up.",
      week:"Letting go of the bracing",
      weeklyFocus:"Let go of the bracing, even when money comes up.",
      why:["A calm place to begin.","This loosens the bracing around money.","This helps you choose more clearly.","This helps you hold it in everyday life."],
      rep:{start:"Every time money came up, my stomach tightened.",
        recognized:"You’ve noticed the tightness comes before the thought, not after, and that it is strongest when you look at bills.",
        chg:["You accepted a gift without paying it back right away.","You looked at your numbers without your stomach dropping."],
        working:"Saying your price out loud is still hard, and rest can still feel like something you have to earn.",
        next:"Keep opening your numbers once a week, and notice when you say you can’t afford it on autopilot."}},
    energy:{label:"Energy & Frequency", n:11, img:"assets/sections/sec-energy.jpg", pos:"72% 26%", name:"Energy Sovereignty",
      line:"Hold my own energy without losing myself in others.",
      changing:"You’re noticing when other people’s emotions influence you and finding it easier to return to yourself.",
      subs:[["Stop absorbing other people’s energy","So I know what’s mine"],["Feel steady and grounded","So other people’s moods don’t move me"],["Clear heavy energy","So I stop carrying what isn’t mine"],["Recover faster after hard moments","So one rough talk doesn’t take my whole day"]],
      qs:["I can tell what’s mine and what’s someone else’s","I stay steady when someone near me is upset","I recover quickly after a hard conversation","I make decisions without needing someone to agree","I feel grounded around family and clients"],
      shift:["Clear","What are you still carrying that no longer belongs to you?"],
      acts:[["Grounding Activation","grounding",8],["Clearing Activation","clearing-activation",8],["Protection & Shielding Activation","protection-shielding",8],["Power Activation","power-activation",4]],
      gap:"what belongs to you and what doesn’t", reflect:"Think of one real moment today with another person.",
      week:"Recognizing what belongs to you",
      weeklyFocus:"Remain connected to yourself during difficult conversations.",
      why:["A calm place to begin.","Reconnect with yourself.","This helps you choose more clearly.","This helps you hold it in everyday life."],
      rep:{start:"I’d take on everyone’s mood and be wiped out by 2pm.",
        recognized:"You’ve noticed that difficult family conversations and busy client days are particularly challenging for you.",
        chg:["You said no without overexplaining.","You recovered more quickly after a difficult conversation."],
        working:"Maintaining your boundaries around family and checking in with yourself before responding to others.",
        next:"Strengthen your ability to remain connected to yourself during challenging interactions."}},
    business:{label:"Business & Impact", n:15, img:"assets/sections/sec-vis.jpg", pos:"62% 26%", name:"Be Seen & Lead",
      line:"Be seen in my work, as I am.",
      changing:"You’re noticing the hold-back before you post or send, and finding it easier to share anyway.",
      subs:[["Be seen and visible","So more people can find my work"],["Make decisions with confidence","So I stop waiting for someone to say yes"],["Lead without second-guessing","So I can say what I mean"],["Bring my real self into my work","So my business feels like me"]],
      qs:["I show up and share my work","I make business decisions with confidence","I speak up without second-guessing myself","I feel visible and okay with it","I run my work from my real self"],
      shift:["Be seen","What would you share if you weren’t worried about being judged?"],
      acts:[["Confidence Activation","confidence-activation",8],["Visibility Activation","visibility-activation",8],["Alignment Activation","alignment-activation",8],["Leadership Recode Activation","leadership-recode-activation",8]],
      gap:"what makes you hold back from being seen", reflect:"Think of one moment today you held back.",
      week:"Staying visible as more people notice",
      weeklyFocus:"Stay visible, even when you want to hold back.",
      why:["A calm place to begin.","This helps you stay visible.","This helps you choose more clearly.","This helps you hold it in everyday life."],
      rep:{start:"I had things to share and kept waiting until I felt ready.",
        recognized:"You’ve noticed the hold-back shows up right before you post or send, and that you feel most visible on days you start with an activation.",
        chg:["You shared something you’d been sitting on for weeks.","You made one decision without asking anyone first."],
        working:"Being seen by people you know is still the hardest, and you still rewrite things more than you need to.",
        next:"Share one real thing a week, not a perfect thing, and make the small decisions faster."}}
  },
  SCORE:{start:[3,3,4,3,3], mid:[4,5,5,5,4], now:[6,5,6,6,6]}
};

/* ===== Dec 11 2026: "A reminder for you" card on the main My Revolution page. Edit the lines here. =====
   mantra        = a line to carry with you (used on normal days)
   encouragement = a gentle line (used when recent check-ins went down)
   celebrate     = shown when check-ins went up. {thing} is filled with the member's own indicator that went up.
   acknowledge   = shown when the member finished a weekly activation. {thing} is filled with that activation's name.
   Pick order: the member's subcategory lines first, then the lines for their area. One line per day, the same all day.
   Money & Receiving, Business & Impact and Energy & Frequency rotate through four types by date: mantra, affirmation, encouragement, motivation.
   affirmation = a kind "I" statement. encouragement = a warm, gentle word. motivation = cheering you on to keep going.
   {name} = the member's first name (if there is no name, the line ends at "Keep going.").
   If recent check-ins went down and today is a motivation day, a gentle encouragement line is shown instead.
   celebration = only when the member's own data reaches a real milestone. A fresh milestone takes priority that day. */
/* Weekly focus line for every subcategory, all five sections (Dec 11 2026). Editable. Shown under "My Weekly Focus" on the dashboard. */
window.MM_WEEKLY_FOCUS = {
  "BI-01": "Let yourself be seen, even when you want to hold back.",
  "BI-02": "Trust your own choice, even when you want to ask around.",
  "BI-03": "Leave room for more, and say yes only when you have it.",
  "BI-04": "Do it your way, even when others do it differently.",
  "BI-05": "Speak like the leader you are, even when you want to hedge.",
  "BI-06": "Take the next small step, even when it feels slow.",
  "BI-07": "Tell people what you offer, without pushing and without hiding it.",
  "BI-08": "Say your price clearly, and hold it.",
  /* Mind & Body */
  "stress_overwhelm": "Take a breath before you take on the next thing.",
  "emotional_wellbeing": "Let the hard feeling pass, and be kind to yourself while it does.",
  "mental_clarity": "Write your thoughts down, so your mind can be quiet.",
  "rest_restoration": "Rest when you need to, and let it be okay.",
  "safety_stability": "Let your body feel safe, even when your mind wants to race.",
  "self_worth": "Treat yourself with the kindness you give everyone else.",
  "embodiment_connection": "Pause and ask your body what it needs.",
  "energy_vitality": "Keep some of your energy for yourself.",
  "control_responsibility": "Let go of what isn’t yours to carry, and let someone help.",
  /* Spiritual Gifts */
  "SG-01": "Use your gifts, even while you’re still learning to trust them.",
  "SG-02": "Trust the first thing you sense, and don’t talk yourself out of it.",
  "SG-03": "Check in with yourself before you follow anyone else’s guidance.",
  "SG-04": "Take a quiet moment to connect with God, in your own way.",
  "SG-05": "Notice what feels true to you, and follow that next step.",
  "SG-06": "Share what you receive, even in small ways.",
  /* Money & Receiving */
  "MR-01": "Look at your money calmly, even when a bill comes in.",
  "MR-02": "Let yourself receive, without feeling like you owe something back.",
  "MR-03": "Let more feel possible, and take one step past where you usually stop.",
  "MR-04": "Ask for what you’re worth, and stand by it.",
  "MR-05": "Stay with today, and let the what-ifs wait.",
  "MR-06": "Pause before you spend, and let your money stay.",
  /* Energy & Frequency */
  "EF-01": "Say no when you need to, without feeling guilty.",
  "EF-02": "Bring your attention back to yourself, and keep some energy for you.",
  "EF-03": "Notice the signs around you, and trust the flow.",
  "EF-04": "Feel your feet on the ground when life gets loud.",
  "EF-05": "Let go of the heavy energy you’ve been carrying.",
  "EF-06": "Make space for your sensitive energy, so you can bounce back."
};
window.MM_REMINDERS = {
  /* Celebrations: shown only when the member's own data reaches the milestone (see trigger in the comment).
     {n} = the real number from their data. {thing} = the real activation name or indicator that went up. */
  celebration: {
    checkin_streak: [   /* trigger: daily check-ins on 3, 5, 7, 10, 14, 15, 21 or 30 days in a row */
      "You’ve checked in {n} days in a row inside the app. We’re so proud of you. Keep up the great work.",
      "That’s {n} days in a row of checking in. Look at you showing up for yourself."
    ],
    checkins_total: [   /* trigger: first daily check-in ever */
      "You did your first daily check-in. That’s a big first step."
    ],
    checkins_total_more: [ /* trigger: 10, 25, 50 or 100 daily check-ins in total */
      "You’ve done {n} daily check-ins inside the app. We’re so proud of you. Keep up the great work."
    ],
    activation_streak: [ /* trigger: an activation finished every day for 5, 10 or 15 days in a row */
      "You’ve finished an activation {n} days in a row. We’re so proud of you. Keep up the great work.",
      "That’s {n} days in a row of finishing an activation. Look at you showing up for yourself."
    ],
    activations_done: [ /* trigger: first weekly activation marked done */
      "You finished your first activation inside Revolutionary Healer. We’re so proud of you."
    ],
    activations_done_more: [ /* trigger: 3, 5 or 10 weekly activations marked done */
      "You’ve officially finished {n} activations inside Revolutionary Healer. We’re so proud of you. Keep up the great work."
    ],
    activation_recent: [ /* trigger: a weekly activation marked done in the last 7 days. {thing} = its name */
      "You finished {thing}. Be proud of yourself."
    ],
    indicator_up: [     /* trigger: the latest check-in went up from the one before. {thing} = that indicator’s name */
      "Look at you. {thing} is going up."
    ]
  },
  general: {
    mantra: [
      "You don't have to prove your worth to receive what God has placed before you."
    ],
    encouragement: [
      "You don't have to have it all figured out today. One small step is enough.",
      "Be gentle with yourself today. You are doing better than you think."
    ],
    celebrate: [
      "Look at you. {thing} is going up.",
      "You showed up for yourself, and it shows. {thing} went up in your check-ins."
    ],
    acknowledge: [
      "You made time for {thing}. That matters.",
      "You finished {thing}. Be proud of yourself."
    ]
  },
  areas: {
    "money-receiving": {
      mantra: [
        "I am allowed to receive without exhausting myself.",
        "I am safe with money, even when a bill comes in.",
        "I am allowed to have more and still be me."
      ],
      encouragement: [
        "One hard money day doesn’t erase your progress. The overall trend is what counts.",
        "A tough day with money is just one day. Look at how far you’ve come overall.",
        "Money feels heavy some days. You can take it one small step at a time.",
        "You are safe, even on days when money feels hard."
      ],
      affirmation: [
        "I am worthy of receiving good things.",
        "I trust myself with money.",
        "I welcome more ease with money."
      ],

      motivation: [
        "You can take one small step with money today. You’ve got this.",
        "Keep going. Every time you face money, you get stronger with it.",
        "You are ready for more. Keep moving toward it.",
        "You’ve been doing an amazing job. Keep up the great work.",
        "You’re showing up for yourself with money, and that matters.",
        "Look how far you’ve come. Keep going, {name}."
      ]
    },
    "spiritual-gifts": {
      mantra: [
        "I can honor my spiritual gifts and still stay in my own power.",
        "I can trust what I sense the first time.",
        "My gifts are safe with me."
      ],
      encouragement: [
        "One doubtful day doesn’t erase your progress. The overall trend is what counts.",
        "Doubt can be loud. Your knowing is still there.",
        "You don't need proof to trust what you feel."
      ]
    },
    "business-impact": {
      mantra: [
        "I don't need to feel completely ready to let myself be seen.",
        "I can trust the choices I make for my business.",
        "My work can grow without me burning out."
      ],
      encouragement: [
        "One hard day doesn’t erase your progress. The overall trend is what counts.",
        "A day you held back doesn’t undo the times you showed up. The overall trend is what counts.",
        "You don't have to do it all today. One honest step is enough.",
        "It's okay to be seen while you're still growing."
      ],
      affirmation: [
        "I am safe to be seen as I am.",
        "I trust myself to lead in my own way.",
        "What I share has value."
      ],

      motivation: [
        "You can let yourself be seen today. You’ve got this.",
        "Keep going. Every time you show up, it gets a little easier.",
        "Your work matters. Keep putting it out there.",
        "You’ve been doing an amazing job. Keep up the great work.",
        "You’re putting yourself out there, and that takes courage. Keep going.",
        "Look how far you’ve come. Keep going, {name}."
      ]
    },
    "mind-body": {
      mantra: [
        "Rest does not take away from my worth.",
        "I can slow down and still be okay.",
        "My body is a safe place to come back to."
      ],
      encouragement: [
        "One hard day doesn’t erase your progress. The overall trend is what counts.",
        "You don't have to carry it all today.",
        "Take one slow breath. You are allowed to rest."
      ]
    },
    "energy-frequency": {
      mantra: [
        "I can love others without carrying what belongs to them.",
        "My energy is my own.",
        "I can stay grounded, even in a busy room."
      ],
      encouragement: [
        "One heavy day doesn’t erase your progress. The overall trend is what counts.",
        "Feeling drained today doesn’t undo the care you’ve given yourself. Look at the overall trend.",
        "If you feel drained today, it's okay to pull your energy back in.",
        "You can say no and still be kind."
      ],
      affirmation: [
        "I am allowed to protect my energy.",
        "I trust myself to know what is mine.",
        "I can feel calm and steady."
      ],

      motivation: [
        "You can protect your energy today. You’ve got this.",
        "Keep going. Every time you honor your energy, you feel more like yourself.",
        "You can stay steady, even when things feel busy.",
        "You’ve been doing an amazing job. Keep up the great work.",
        "You’re taking care of your energy, and that matters.",
        "Look how far you’ve come. Keep going, {name}."
      ]
    }
  },
  subs: {
    /* Money & Receiving */
    "MR-01": { mantra: ["I am safe with money, and I can breathe when money comes up."] },
    "MR-02": { mantra: ["I am allowed to receive without earning it first."] },
    "MR-03": { mantra: ["More is possible for me, and I am ready for it."] },
    "MR-04": { mantra: ["I am worthy of good money, just as I am."] },
    "MR-05": { mantra: ["I can trust that I will be okay with money."] },
    "MR-06": { mantra: ["I can receive good things and let them stay."] },
    /* Business & Impact */
    "BI-01": { mantra: ["I am safe being seen, just as I am."] },
    "BI-02": { mantra: ["I trust myself to make good choices for my business."] },
    "BI-03": { mantra: ["I can hold success and still feel calm."] },
    "BI-04": { mantra: ["My business can follow what feels true to me."] },
    "BI-05": { mantra: ["I can lead in my own way."] },
    "BI-06": { mantra: ["I can keep going, one steady step at a time."] },
    "BI-07": { mantra: ["I can talk about what I offer, and let people decide."] },
    "BI-08": { mantra: ["I can say my price and let it be enough."] },
    /* Energy & Frequency */
    "EF-01": { mantra: ["I get to decide what I take on and what I let go."] },
    "EF-02": { mantra: ["I can call my energy back to me."] },
    "EF-03": { mantra: ["I am guided, and I can trust the flow."] },
    "EF-04": { mantra: ["I am grounded, steady and held."] },
    "EF-05": { mantra: ["I can let go of what feels heavy."] },
    "EF-06": { mantra: ["Being sensitive is a gift, and I can care for it."] },
    /* Spiritual Gifts */
    "SG-01": { mantra: ["My gifts are welcome to open, at my own pace."] },
    "SG-02": { mantra: ["I trust what I know, even before I can explain it."] },
    "SG-03": { mantra: ["I can listen to others and still trust myself."] },
    "SG-04": { mantra: ["I am close to God, even on quiet days."] },
    "SG-05": { mantra: ["My purpose is already in me."] },
    "SG-06": { mantra: ["I can live my gifts in my everyday life."] },
    /* Mind & Body */
    "stress_overwhelm": { mantra: ["I can be calm, even when life is busy."] },
    "emotional_wellbeing": { mantra: ["My feelings are welcome, and they can move through me."] },
    "mental_clarity": { mantra: ["My mind can slow down, and I can think clearly."] },
    "rest_restoration": { mantra: ["I am allowed to rest without feeling guilty."] },
    "safety_stability": { mantra: ["I am safe, right here, right now."] },
    "self_worth": { mantra: ["I am enough, just as I am."] },
    "embodiment_connection": { mantra: ["I can come back to my body and feel at home there."] },
    "energy_vitality": { mantra: ["My energy can come back to me."] },
    "control_responsibility": { mantra: ["I don't have to hold everything together by myself."] }
  }
};
