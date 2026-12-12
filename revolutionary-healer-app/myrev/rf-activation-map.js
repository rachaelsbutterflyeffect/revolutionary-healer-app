/* Activation map for Money & Receiving, Business & Impact and Energy & Frequency (Dec 11 2026, m). Mock-up only.
   THIS IS THE ONE CONFIG BLOCK A BACK-END PORT SHOULD COPY. Nothing about activations is hard-coded in the engines (rf-mr.js, rf-bi.js, rf-ef.js).
   Rachael (Dec 11 2026): use ONLY activations that are live in the member library (ACTIVATION_DETAILS in public/app.html on origin/main, 47 entries).
   Nothing invented. Where no live activation fits well, the next-best live match is used and marked ⚑ below for her to review.
   Each subcategory: a lead (weight 1.0), a support (0.8) and a third (0.6), so every result can show at least three.
   Dec 11 2026 swaps (Rachael): the old weak fits (MR-04, MR-05, BI-03, BI-06, EF-02, EF-03, EF-06) were replaced with the best-fit live library activations, chosen from each activation's own description, from any section. Patterns ("Do these sound like you?") point to one activation each.

   To swap in a new recording later (no code changes): add it to the live library and rf-catalog.js, then put its slug and title in a slot here.
   A slot is used only when status is "live" AND the slug is in the live library catalog (RH_CATALOG). A slot marked status "planned" is skipped.
   On load, every live slot writes its weight into that catalog item's subs, so the weekly recommendations (rf-reco.js) follow this map too. */
(function (root) {
  "use strict";
  var MAP = { version: "act-map-2026-12-11m", weights: { lead: 1.0, support: 0.8, support2: 0.6 } };
  MAP.subs = {
    // Money & Receiving
    "MR-01": [ // Financial Safety
      { slug: "more-than-enough-activation", title: "More Than Enough Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "nervous-system-expansion", title: "Nervous System Expansion", role: "support", weight: 0.8, status: "live" },
      { slug: "prosperity-flow-activation", title: "Prosperity Flow Activation", role: "support2", weight: 0.6, status: "live" } ],
    "MR-02": [ // Receiving Without Earning
      { slug: "prosperity-flow-activation", title: "Prosperity Flow Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "worthiness", title: "Worthiness", role: "support", weight: 0.8, status: "live" },
      { slug: "more-than-enough-activation", title: "More Than Enough Activation", role: "support2", weight: 0.6, status: "live" } ],
    "MR-03": [ // Breaking Your Financial Ceiling
      { slug: "gap-method-expander", title: "Success Code Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "million-dollar-blueprint-activation", title: "Million Dollar Blueprint Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "wealth-frequency-activation", title: "Wealth Frequency Activation", role: "support2", weight: 0.6, status: "live" } ],
    "MR-04": [ // Financial Self-Worth
      { slug: "worthiness", title: "Worthiness", role: "lead", weight: 1.0, status: "live" },
      { slug: "wealth-frequency-activation", title: "Wealth Frequency Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "more-than-enough-activation", title: "More Than Enough Activation", role: "support2", weight: 0.6, status: "live" } ],
    "MR-05": [ // Trusting Your Financial Future
      { slug: "creator-within-activation", title: "Creator Within Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "prosperity-flow-activation", title: "Prosperity Flow Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "nervous-system-expansion", title: "Nervous System Expansion", role: "support2", weight: 0.6, status: "live" } ],
    "MR-06": [ // Receiving & Holding Wealth
      { slug: "wealth-frequency-activation", title: "Wealth Frequency Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "more-than-enough-activation", title: "More Than Enough Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "prosperity-flow-activation", title: "Prosperity Flow Activation", role: "support2", weight: 0.6, status: "live" } ],
    // Business & Impact
    "BI-01": [ // Safety in Being Seen
      { slug: "visibility-activation", title: "Visibility Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "gap-method-leader", title: "Expansion Activation: Become Visible & Seen As You Expand Your Light", role: "support", weight: 0.8, status: "live" },
      { slug: "confidence-activation", title: "Confidence Activation", role: "support2", weight: 0.6, status: "live" } ],
    "BI-02": [ // Trusting Your Business Decisions
      { slug: "confidence-activation", title: "Confidence Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "alignment-activation", title: "Alignment Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "gap-method-wayshower", title: "Removing the Frequency of Doubt", role: "support2", weight: 0.6, status: "live" } ],
    "BI-03": [ // Capacity for Success
      { slug: "more-than-enough-activation", title: "More Than Enough Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "gap-method-expander", title: "Success Code Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "nervous-system-recalibration", title: "Nervous System Recalibration Activation", role: "support2", weight: 0.6, status: "live" } ],
    "BI-04": [ // Soul-Led Business & Alignment
      { slug: "emerging-your-soul-into-your-business", title: "Emerging Your Soul Into Your Business Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "impact-vibe-booster", title: "Impact Vibe Booster", role: "support", weight: 0.8, status: "live" },
      { slug: "alignment-activation", title: "Alignment Activation", role: "support2", weight: 0.6, status: "live" } ],
    "BI-05": [ // Leadership & Authority
      { slug: "leadership-recode-activation", title: "Leadership Recode Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "throat-chakra-activation", title: "Throat Chakra Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "power-activation", title: "Power Activation", role: "support2", weight: 0.6, status: "live" } ],
    "BI-06": [ // Business Momentum & Growth
      { slug: "creator-within-activation", title: "Creator Within Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "crystal-business-activation", title: "Crystal Business Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "morning-vibe-booster", title: "Morning Vibe Booster", role: "support2", weight: 0.6, status: "live" } ],
    "BI-07": [ // Getting Clients & Sales
      { slug: "magnetic-field-activation", title: "Magnetic Field Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "confidence-activation", title: "Confidence Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "visibility-activation", title: "Visibility Activation", role: "support2", weight: 0.6, status: "live" } ],
    "BI-08": [ // Money & Pricing
      { slug: "wealth-frequency-activation", title: "Wealth Frequency Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "worthiness", title: "Worthiness", role: "support", weight: 0.8, status: "live" },
      { slug: "gap-method-expander", title: "Success Code Activation", role: "support2", weight: 0.6, status: "live" } ],
    // Energy & Frequency
    "EF-01": [ // Energetic Boundaries
      { slug: "protection-shielding", title: "Protection & Shielding Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "clearing-activation", title: "Clearing Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "power-activation", title: "Power Activation", role: "support2", weight: 0.6, status: "live" } ],
    "EF-02": [ // Calling Your Energy Back
      { slug: "embodiment-activation", title: "Embodiment Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "grounding", title: "Grounding Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "nervous-system-expansion", title: "Nervous System Expansion", role: "support2", weight: 0.6, status: "live" } ],
    "EF-03": [ // Divine Alignment
      { slug: "activating-your-channel-to-spirit", title: "Activating Your Channel To Spirit Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "remembrance-activation", title: "Remembrance Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "timeline-collapse-activation", title: "Timeline Collapse Activation", role: "support2", weight: 0.6, status: "live" } ],
    "EF-04": [ // Grounding & Energetic Stability
      { slug: "grounding", title: "Grounding Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "10-min-earth-star-activation", title: "10 Min Earth Star Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "nervous-system-expansion", title: "Nervous System Expansion", role: "support2", weight: 0.6, status: "live" } ],
    "EF-05": [ // Energetic Clearing & Release
      { slug: "clearing-activation", title: "Clearing Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "pink-cloud-activation", title: "Pink Cloud Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "sacred-bowl-activation", title: "Sacred Bowl Activation", role: "support2", weight: 0.6, status: "live" } ],
    "EF-06": [ // Energetic Sensitivity & Management
      { slug: "protection-shielding", title: "Protection & Shielding Activation", role: "lead", weight: 1.0, status: "live" },
      { slug: "sacred-bowl-activation", title: "Sacred Bowl Activation", role: "support", weight: 0.8, status: "live" },
      { slug: "nervous-system-recalibration", title: "Nervous System Recalibration Activation", role: "support2", weight: 0.6, status: "live" } ]
  };
  MAP.patterns = {
    mr_avoid: { slug: "nervous-system-expansion", title: "Nervous System Expansion", status: "live" },
    mr_brace: { slug: "more-than-enough-activation", title: "More Than Enough Activation", status: "live" },
    mr_push_help: { slug: "prosperity-flow-activation", title: "Prosperity Flow Activation", status: "live" },
    mr_earn: { slug: "worthiness", title: "Worthiness", status: "live" },
    mr_edge: { slug: "gap-method-expander", title: "Success Code Activation", status: "live" },
    mr_discount: { slug: "worthiness", title: "Worthiness", status: "live" },
    mr_whatif: { slug: "creator-within-activation", title: "Creator Within Activation", status: "live" },
    mr_slip: { slug: "wealth-frequency-activation", title: "Wealth Frequency Activation", status: "live" },
    mr_behind: { slug: "million-dollar-blueprint-activation", title: "Million Dollar Blueprint Activation", status: "live" },
    bi_hide: { slug: "visibility-activation", title: "Visibility Activation", status: "live" },
    bi_pullback: { slug: "gap-method-leader", title: "Expansion Activation: Become Visible & Seen As You Expand Your Light", status: "live" },
    bi_ask_all: { slug: "confidence-activation", title: "Confidence Activation", status: "live" },
    bi_back_forth: { slug: "alignment-activation", title: "Alignment Activation", status: "live" },
    bi_buried: { slug: "gap-method-creator", title: "Freedom Timeline Activation", status: "live" },
    bi_pull_good: { slug: "million-dollar-blueprint-activation", title: "Million Dollar Blueprint Activation", status: "live" },
    bi_copy: { slug: "emerging-your-soul-into-your-business", title: "Emerging Your Soul Into Your Business Activation", status: "live" },
    bi_small: { slug: "leadership-recode-activation", title: "Leadership Recode Activation", status: "live" },
    bi_stall: { slug: "crystal-business-activation", title: "Crystal Business Activation", status: "live" },
    bi_avoid_sell: { slug: "magnetic-field-activation", title: "Magnetic Field Activation", status: "live" },
    bi_cheap: { slug: "wealth-frequency-activation", title: "Wealth Frequency Activation", status: "live" },
    ef_take_on: { slug: "protection-shielding", title: "Protection & Shielding Activation", status: "live" },
    ef_yes: { slug: "power-activation", title: "Power Activation", status: "live" },
    ef_empty: { slug: "embodiment-activation", title: "Embodiment Activation", status: "live" },
    ef_scatter: { slug: "grounding", title: "Grounding Activation", status: "live" },
    ef_force: { slug: "timeline-collapse-activation", title: "Timeline Collapse Activation", status: "live" },
    ef_float: { slug: "grounding", title: "Grounding Activation", status: "live" },
    ef_heavy: { slug: "clearing-activation", title: "Clearing Activation", status: "live" },
    ef_busy: { slug: "pink-cloud-activation", title: "Pink Cloud Activation", status: "live" },
    ef_hide: { slug: "sacred-bowl-activation", title: "Sacred Bowl Activation", status: "live" }
  };
  MAP.applyToCatalog = function () {
    var c = root.RH_CATALOG; if (!c || !c.items) return;
    Object.keys(MAP.subs).forEach(function (code) {
      MAP.subs[code].forEach(function (x) {
        if (x.status !== "live") return;
        var it = c.items.filter(function (i) { return i.slug === x.slug; })[0];
        if (it) { it.subs = it.subs || {}; it.subs[code] = Math.max(it.subs[code] || 0, x.weight); }
      });
    });
    Object.keys(MAP.patterns).forEach(function (id) {
      var x = MAP.patterns[id]; if (!x || x.status !== "live") return;
      var it = c.items.filter(function (i) { return i.slug === x.slug; })[0];
      if (it) { it.pats = it.pats || {}; it.pats[id] = Math.max(it.pats[id] || 0, 0.9); }
    });
  };

  /* ===== ONE SHARED RULE for every subcategory in all five sections (Rachael, Dec 11 2026) =====
     Each subcategory list = its MAIN (targeted) activations first, then every live library activation that genuinely SUPPORTS it, from any section.
     Most library activations cross categories, so the supportive sets are generous: clearing, grounding and Earth Star go everywhere;
     protection goes to all Spiritual Gifts, all Energy & Frequency and the boundary / over-responsibility areas; the vibe boosters and Magnetic Field
     go to Money & Receiving and Business & Impact; Timeline Collapse goes to Mind & Body, Money, Business and Energy; and so on.
     Left out on purpose: SPOOKBOUND, 5 Days of Reset and Restore, and the Gap Method duplicates (Nervous System Recalibration / Activating Your Gifts copies).
     No cap on list length. Expansion always sits just before Recalibration. Edit MAIN and SUPPORT here; nothing else needs to change.
     SUPPORT[slug] = the subcategories that activation supports. SUPPORT_ORDER = the order supportive activations appear in (most general first). */
  var MAIN = {
 "stress_overwhelm": [
  "nervous-system-expansion",
  "nervous-system-recalibration",
  "slowing-the-mind"
 ],
 "emotional_wellbeing": [
  "lifting-emotional-anxiety",
  "embodiment-activation",
  "nervous-system-expansion"
 ],
 "mental_clarity": [
  "slowing-the-mind",
  "clearing-activation",
  "lifting-you-higher-activation"
 ],
 "rest_restoration": [
  "slowing-the-mind",
  "nervous-system-expansion",
  "nervous-system-recalibration",
  "lifting-emotional-anxiety"
 ],
 "safety_stability": [
  "nervous-system-expansion",
  "nervous-system-recalibration",
  "grounding",
  "10-min-earth-star-activation"
 ],
 "self_worth": [
  "worthiness",
  "more-than-enough-activation",
  "power-activation"
 ],
 "embodiment_connection": [
  "embodiment-activation",
  "grounding",
  "nervous-system-expansion"
 ],
 "energy_vitality": [
  "clearing-activation",
  "pink-cloud-activation",
  "power-activation"
 ],
 "control_responsibility": [
  "nervous-system-expansion",
  "nervous-system-recalibration",
  "protection-shielding",
  "slowing-the-mind"
 ],
 "SG-01": [
  "activating-your-gifts",
  "third-eye-activation",
  "activating-your-channel-to-spirit",
  "clairvoyance-activation",
  "intuition-activation"
 ],
 "SG-02": [
  "intuition-activation",
  "gap-method-wayshower",
  "activating-your-gifts",
  "lifting-you-higher-activation"
 ],
 "SG-03": [
  "protection-shielding",
  "clearing-activation",
  "lifting-you-higher-activation",
  "power-activation"
 ],
 "SG-04": [
  "activating-your-channel-to-spirit",
  "light-frequency-activation",
  "remembrance-activation",
  "intuition-activation"
 ],
 "SG-05": [
  "remembrance-activation",
  "creator-within-activation",
  "timeline-collapse-activation",
  "impact-vibe-booster"
 ],
 "SG-06": [
  "creator-within-activation",
  "clairvoyance-activation",
  "throat-chakra-activation",
  "embodiment-activation",
  "expansion-activation"
 ],
 "MR-01": [
  "more-than-enough-activation",
  "nervous-system-expansion",
  "prosperity-flow-activation"
 ],
 "MR-02": [
  "prosperity-flow-activation",
  "worthiness",
  "more-than-enough-activation"
 ],
 "MR-03": [
  "gap-method-expander",
  "million-dollar-blueprint-activation",
  "wealth-frequency-activation"
 ],
 "MR-04": [
  "worthiness",
  "wealth-frequency-activation",
  "more-than-enough-activation"
 ],
 "MR-05": [
  "creator-within-activation",
  "prosperity-flow-activation",
  "nervous-system-expansion"
 ],
 "MR-06": [
  "wealth-frequency-activation",
  "more-than-enough-activation",
  "prosperity-flow-activation"
 ],
 "BI-01": [
  "visibility-activation",
  "gap-method-leader",
  "confidence-activation"
 ],
 "BI-02": [
  "confidence-activation",
  "alignment-activation",
  "gap-method-wayshower"
 ],
 "BI-03": [
  "more-than-enough-activation",
  "gap-method-expander",
  "nervous-system-expansion",
  "nervous-system-recalibration"
 ],
 "BI-04": [
  "emerging-your-soul-into-your-business",
  "impact-vibe-booster",
  "alignment-activation"
 ],
 "BI-05": [
  "leadership-recode-activation",
  "throat-chakra-activation",
  "power-activation"
 ],
 "BI-06": [
  "creator-within-activation",
  "crystal-business-activation",
  "morning-vibe-booster"
 ],
 "BI-07": [
  "magnetic-field-activation",
  "confidence-activation",
  "visibility-activation"
 ],
 "BI-08": [
  "wealth-frequency-activation",
  "worthiness",
  "gap-method-expander"
 ],
 "EF-01": [
  "protection-shielding",
  "clearing-activation",
  "power-activation"
 ],
 "EF-02": [
  "embodiment-activation",
  "grounding",
  "nervous-system-expansion"
 ],
 "EF-03": [
  "activating-your-channel-to-spirit",
  "remembrance-activation",
  "timeline-collapse-activation"
 ],
 "EF-04": [
  "grounding",
  "10-min-earth-star-activation",
  "nervous-system-expansion"
 ],
 "EF-05": [
  "clearing-activation",
  "pink-cloud-activation",
  "sacred-bowl-activation"
 ],
 "EF-06": [
  "protection-shielding",
  "sacred-bowl-activation",
  "nervous-system-expansion",
  "nervous-system-recalibration"
 ]
};
  var SUPPORT = {
 "clearing-activation": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "rest_restoration",
  "safety_stability",
  "self_worth",
  "embodiment_connection",
  "control_responsibility",
  "SG-01",
  "SG-02",
  "SG-04",
  "SG-05",
  "SG-06",
  "MR-01",
  "MR-02",
  "MR-03",
  "MR-04",
  "MR-05",
  "MR-06",
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-06",
  "BI-07",
  "BI-08",
  "EF-02",
  "EF-03",
  "EF-04",
  "EF-06"
 ],
 "grounding": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "mental_clarity",
  "rest_restoration",
  "self_worth",
  "energy_vitality",
  "control_responsibility",
  "SG-01",
  "SG-02",
  "SG-03",
  "SG-04",
  "SG-05",
  "SG-06",
  "MR-01",
  "MR-02",
  "MR-03",
  "MR-04",
  "MR-05",
  "MR-06",
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-06",
  "BI-07",
  "BI-08",
  "EF-01",
  "EF-03",
  "EF-05",
  "EF-06"
 ],
 "10-min-earth-star-activation": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "mental_clarity",
  "rest_restoration",
  "self_worth",
  "embodiment_connection",
  "energy_vitality",
  "control_responsibility",
  "SG-01",
  "SG-02",
  "SG-03",
  "SG-04",
  "SG-05",
  "SG-06",
  "MR-01",
  "MR-02",
  "MR-03",
  "MR-04",
  "MR-05",
  "MR-06",
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-06",
  "BI-07",
  "BI-08",
  "EF-01",
  "EF-02",
  "EF-03",
  "EF-05",
  "EF-06"
 ],
 "protection-shielding": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "rest_restoration",
  "safety_stability",
  "embodiment_connection",
  "SG-01",
  "SG-02",
  "SG-04",
  "SG-05",
  "SG-06",
  "EF-02",
  "EF-03",
  "EF-04",
  "EF-05"
 ],
 "nervous-system-expansion": [
  "mental_clarity",
  "self_worth",
  "energy_vitality",
  "SG-01",
  "SG-02",
  "SG-03",
  "SG-04",
  "SG-05",
  "SG-06",
  "MR-02",
  "MR-03",
  "MR-04",
  "MR-06",
  "BI-01",
  "BI-02",
  "BI-04",
  "BI-05",
  "BI-06",
  "BI-07",
  "BI-08",
  "EF-01",
  "EF-03",
  "EF-05"
 ],
 "sacred-bowl-activation": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "mental_clarity",
  "rest_restoration",
  "safety_stability",
  "self_worth",
  "embodiment_connection",
  "energy_vitality",
  "control_responsibility",
  "SG-01",
  "SG-02",
  "SG-03",
  "SG-04",
  "SG-05",
  "SG-06",
  "MR-01",
  "MR-05",
  "BI-03",
  "BI-06",
  "EF-01",
  "EF-02",
  "EF-03",
  "EF-04"
 ],
 "lifting-you-higher-activation": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "rest_restoration",
  "safety_stability",
  "self_worth",
  "embodiment_connection",
  "energy_vitality",
  "SG-01",
  "SG-04",
  "SG-05",
  "SG-06",
  "MR-02",
  "MR-03",
  "MR-05",
  "BI-01",
  "BI-06",
  "EF-01",
  "EF-02",
  "EF-03",
  "EF-04",
  "EF-05",
  "EF-06"
 ],
 "lifting-emotional-anxiety": [
  "stress_overwhelm",
  "mental_clarity",
  "safety_stability",
  "self_worth",
  "embodiment_connection",
  "energy_vitality",
  "control_responsibility",
  "SG-02",
  "MR-01",
  "MR-05",
  "BI-01",
  "BI-03",
  "EF-01",
  "EF-05",
  "EF-06"
 ],
 "slowing-the-mind": [
  "emotional_wellbeing",
  "safety_stability",
  "self_worth",
  "embodiment_connection",
  "energy_vitality",
  "SG-02",
  "MR-01",
  "MR-05",
  "BI-02",
  "BI-06",
  "EF-01",
  "EF-04",
  "EF-05",
  "EF-06"
 ],
 "embodiment-activation": [
  "stress_overwhelm",
  "mental_clarity",
  "rest_restoration",
  "safety_stability",
  "self_worth",
  "energy_vitality",
  "control_responsibility",
  "SG-01",
  "MR-04",
  "BI-01",
  "BI-05",
  "EF-01",
  "EF-03",
  "EF-04",
  "EF-05",
  "EF-06"
 ],
 "light-frequency-activation": [
  "rest_restoration",
  "safety_stability",
  "self_worth",
  "embodiment_connection",
  "energy_vitality",
  "SG-01",
  "SG-02",
  "SG-03",
  "SG-05",
  "SG-06",
  "MR-02",
  "MR-03",
  "BI-01",
  "BI-07",
  "EF-01",
  "EF-02",
  "EF-03",
  "EF-04",
  "EF-05",
  "EF-06"
 ],
 "pink-cloud-activation": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "mental_clarity",
  "rest_restoration",
  "safety_stability",
  "self_worth",
  "embodiment_connection",
  "control_responsibility",
  "SG-03",
  "SG-06",
  "MR-05",
  "BI-06",
  "EF-01",
  "EF-02",
  "EF-03",
  "EF-04",
  "EF-06"
 ],
 "gap-method-wayshower": [
  "mental_clarity",
  "self_worth",
  "SG-01",
  "SG-03",
  "SG-04",
  "SG-05",
  "SG-06",
  "MR-04",
  "MR-05",
  "BI-01",
  "BI-05"
 ],
 "throat-chakra-activation": [
  "self_worth",
  "control_responsibility",
  "SG-03",
  "MR-04",
  "BI-01",
  "BI-07",
  "BI-08",
  "EF-01"
 ],
 "worthiness": [
  "emotional_wellbeing",
  "SG-02",
  "SG-05",
  "MR-01",
  "MR-03",
  "MR-05",
  "MR-06",
  "BI-03",
  "BI-07"
 ],
 "confidence-activation": [
  "self_worth",
  "SG-01",
  "SG-02",
  "SG-06",
  "MR-02",
  "MR-03",
  "MR-04",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-06",
  "BI-08"
 ],
 "power-activation": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "mental_clarity",
  "rest_restoration",
  "safety_stability",
  "embodiment_connection",
  "control_responsibility",
  "SG-02",
  "MR-04",
  "BI-01",
  "EF-02",
  "EF-03",
  "EF-04",
  "EF-05",
  "EF-06"
 ],
 "timeline-collapse-activation": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "mental_clarity",
  "rest_restoration",
  "safety_stability",
  "self_worth",
  "embodiment_connection",
  "energy_vitality",
  "control_responsibility",
  "SG-02",
  "MR-01",
  "MR-02",
  "MR-03",
  "MR-04",
  "MR-05",
  "MR-06",
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-06",
  "BI-07",
  "BI-08",
  "EF-01",
  "EF-02",
  "EF-04",
  "EF-05",
  "EF-06"
 ],
 "nervous-system-recalibration": [
  "emotional_wellbeing",
  "mental_clarity",
  "self_worth",
  "embodiment_connection",
  "energy_vitality",
  "SG-02",
  "MR-01",
  "MR-05",
  "BI-06",
  "EF-01",
  "EF-02",
  "EF-03",
  "EF-04",
  "EF-05"
 ],
 "morning-vibe-booster": [
  "stress_overwhelm",
  "emotional_wellbeing",
  "mental_clarity",
  "rest_restoration",
  "safety_stability",
  "energy_vitality",
  "MR-01",
  "MR-02",
  "MR-03",
  "MR-04",
  "MR-05",
  "MR-06",
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-07",
  "BI-08"
 ],
 "impact-vibe-booster": [
  "SG-06",
  "MR-03",
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-05",
  "BI-06",
  "BI-07",
  "BI-08"
 ],
 "yes-factor-vibe-booster": [
  "self_worth",
  "SG-01",
  "MR-01",
  "MR-02",
  "MR-03",
  "MR-04",
  "MR-05",
  "MR-06",
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-06",
  "BI-07",
  "BI-08"
 ],
 "magnetic-field-activation": [
  "MR-01",
  "MR-02",
  "MR-03",
  "MR-04",
  "MR-05",
  "MR-06",
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-06",
  "BI-08"
 ],
 "prosperity-flow-activation": [
  "MR-03",
  "MR-04",
  "BI-03",
  "BI-07",
  "BI-08"
 ],
 "more-than-enough-activation": [
  "MR-03",
  "MR-05",
  "BI-08"
 ],
 "wealth-frequency-activation": [
  "MR-01",
  "MR-02",
  "MR-05",
  "BI-03"
 ],
 "million-dollar-blueprint-activation": [
  "MR-04",
  "MR-06",
  "BI-03",
  "BI-06",
  "BI-08"
 ],
 "gap-method-expander": [
  "MR-06",
  "BI-06"
 ],
 "creator-within-activation": [
  "embodiment_connection",
  "BI-04"
 ],
 "visibility-activation": [
  "SG-06",
  "BI-05",
  "BI-06"
 ],
 "gap-method-leader": [
  "SG-06",
  "BI-05",
  "BI-07"
 ],
 "expansion-activation": [
  "SG-01",
  "BI-01",
  "BI-07"
 ],
 "alignment-activation": [
  "SG-05",
  "BI-01",
  "BI-03",
  "BI-05",
  "BI-06",
  "BI-07",
  "BI-08",
  "EF-03"
 ],
 "crystal-business-activation": [
  "BI-01",
  "BI-02",
  "BI-03",
  "BI-04",
  "BI-05",
  "BI-07",
  "BI-08"
 ],
 "emerging-your-soul-into-your-business": [
  "SG-05",
  "BI-01",
  "BI-05",
  "BI-06"
 ],
 "leadership-recode-activation": [
  "control_responsibility",
  "BI-01",
  "BI-02"
 ],
 "gap-method-creator": [
  "MR-03",
  "BI-03",
  "BI-04",
  "BI-06"
 ],
 "intuition-activation": [
  "mental_clarity",
  "SG-03",
  "SG-05",
  "SG-06",
  "BI-02"
 ],
 "activating-your-gifts": [
  "SG-03",
  "SG-06"
 ],
 "third-eye-activation": [
  "SG-02",
  "SG-03",
  "SG-04"
 ],
 "clairvoyance-activation": [
  "SG-02",
  "SG-04"
 ],
 "activating-your-channel-to-spirit": [
  "SG-02",
  "SG-03"
 ],
 "remembrance-activation": [
  "self_worth",
  "SG-06"
 ]
};
  var SUPPORT_ORDER = ["clearing-activation", "grounding", "10-min-earth-star-activation", "protection-shielding", "nervous-system-expansion", "sacred-bowl-activation", "lifting-you-higher-activation", "lifting-emotional-anxiety", "slowing-the-mind", "embodiment-activation", "light-frequency-activation", "pink-cloud-activation", "gap-method-wayshower", "throat-chakra-activation", "worthiness", "confidence-activation", "power-activation", "timeline-collapse-activation", "nervous-system-recalibration", "morning-vibe-booster", "impact-vibe-booster", "yes-factor-vibe-booster", "magnetic-field-activation", "prosperity-flow-activation", "more-than-enough-activation", "wealth-frequency-activation", "million-dollar-blueprint-activation", "gap-method-expander", "creator-within-activation", "visibility-activation", "gap-method-leader", "expansion-activation", "alignment-activation", "crystal-business-activation", "emerging-your-soul-into-your-business", "leadership-recode-activation", "gap-method-creator", "intuition-activation", "activating-your-gifts", "third-eye-activation", "clairvoyance-activation", "activating-your-channel-to-spirit", "remembrance-activation"];
  var TITLES = {
 "visibility-activation": "Visibility Activation",
 "crystal-business-activation": "Crystal Business Activation",
 "confidence-activation": "Confidence Activation",
 "expansion-activation": "Expansion Activation",
 "third-eye-activation": "Third Eye Activation",
 "sacred-bowl-activation": "Sacred Bowl Activation",
 "throat-chakra-activation": "Throat Chakra Activation",
 "activating-your-channel-to-spirit": "Activating Your Channel To Spirit Activation",
 "million-dollar-blueprint-activation": "Million Dollar Blueprint Activation",
 "gap-method-expander": "Success Code Activation",
 "leadership-recode-activation": "Leadership Recode Activation",
 "clearing-activation": "Clearing Activation",
 "gap-method-creator": "Freedom Timeline Activation",
 "gap-method-leader": "Expansion Activation: Become Visible & Seen As You Expand Your Light",
 "activating-your-gifts": "Activating Your Gifts Activation",
 "more-than-enough-activation": "More Than Enough Activation",
 "embodiment-activation": "Embodiment Activation",
 "morning-vibe-booster": "Morning Vibe Booster",
 "impact-vibe-booster": "Impact Vibe Booster",
 "nervous-system-expansion": "Nervous System Expansion",
 "protection-shielding": "Protection & Shielding Activation",
 "nervous-system-recalibration": "Nervous System Recalibration Activation",
 "clairvoyance-activation": "Clairvoyance Activation",
 "prosperity-flow-activation": "Prosperity Flow Activation",
 "power-activation": "Power Activation",
 "grounding": "Grounding Activation",
 "10-min-earth-star-activation": "10 Min Earth Star Activation",
 "wealth-frequency-activation": "Wealth Frequency Activation",
 "gap-method-wayshower": "Removing the Frequency of Doubt",
 "creator-within-activation": "Creator Within Activation",
 "emerging-your-soul-into-your-business": "Emerging Your Soul Into Your Business Activation",
 "remembrance-activation": "Remembrance Activation",
 "timeline-collapse-activation": "Timeline Collapse Activation",
 "magnetic-field-activation": "Magnetic Field Activation",
 "pink-cloud-activation": "Pink Cloud Activation",
 "lifting-you-higher-activation": "Lifting You Higher Activation: Raise your Vibration Above The Matrix Frequencies",
 "light-frequency-activation": "Light Frequency Activation: Increase your Light and Shine Like the Sun!",
 "alignment-activation": "Alignment Activation",
 "yes-factor-vibe-booster": "Yes Factor Vibe Booster",
 "lifting-emotional-anxiety": "Lifting Emotional Anxiety",
 "slowing-the-mind": "Slowing the Mind",
 "worthiness": "Worthiness",
 "intuition-activation": "Intuition Activation"
};
  var EXCLUDE = ["spookbound-2026", "rr-intro", "gap-method-guardian", "gap-method-messenger"];
  function titleOf(slug) { return TITLES[slug] || slug; }
  function fixNSE(list) { // Expansion just before Recalibration
    var ri = list.indexOf("nervous-system-recalibration"); if (ri < 0) return list;
    var ei = list.indexOf("nervous-system-expansion");
    if (ei < 0) list.splice(ri, 0, "nervous-system-expansion");
    else if (ei > ri) { list.splice(ei, 1); list.splice(list.indexOf("nervous-system-recalibration"), 0, "nervous-system-expansion"); }
    return list;
  }
  MAP.mainOf = function (code) { return (MAIN[code] || []).slice(); };
  MAP.listFor = function (code) { // [{slug, title, role}] main first, then supportive
    var live = root.RH_LIVE_SLUGS;
    var ok = function (s) { return EXCLUDE.indexOf(s) < 0 && (!live || live.indexOf(s) >= 0); };
    var main = fixNSE((MAIN[code] || []).filter(ok));
    var sup = SUPPORT_ORDER.filter(function (s) { return ok(s) && main.indexOf(s) < 0 && (SUPPORT[s] || []).indexOf(code) >= 0; });
    var ri2 = sup.indexOf("nervous-system-recalibration");
    if (ri2 >= 0 && sup.indexOf("nervous-system-expansion") < 0 && main.indexOf("nervous-system-expansion") < 0) sup.splice(ri2, 0, "nervous-system-expansion");
    else if (ri2 >= 0) sup = fixNSE(sup);
    sup = sup.filter(function (x, i) { return sup.indexOf(x) === i && main.indexOf(x) < 0; });
    if (sup.indexOf("nervous-system-expansion") >= 0 && main.indexOf("nervous-system-recalibration") >= 0 && main.indexOf("nervous-system-expansion") < 0) { /* expansion stays supportive */ }
    return main.map(function (s) { return { slug: s, title: titleOf(s), role: "main" }; })
      .concat(sup.map(function (s) { return { slug: s, title: titleOf(s), role: "supportive" }; }));
  };
  MAP.resultList = function (code, pats, patternAct) { // the member's list: mains, confirmed-pattern activations, then supportive. No cap.
    var L = MAP.listFor(code); if (!L.length) return null;
    var mains = L.filter(function (x) { return x.role === "main"; }), sup = L.filter(function (x) { return x.role === "supportive"; });
    var out = mains.slice();
    (pats || []).slice(0, 2).forEach(function (p) { var a = patternAct ? patternAct(p) : null; if (a && !out.some(function (x) { return x.slug === a[1]; })) out.push({ slug: a[1], title: a[0], role: "main" }); });
    sup.forEach(function (x) { if (!out.some(function (y) { return y.slug === x.slug; })) out.push(x); });
    var slugs = fixNSE(out.map(function (x) { return x.slug; }));
    var by = {}; out.forEach(function (x) { by[x.slug] = x; });
    if (slugs.indexOf("nervous-system-expansion") >= 0 && !by["nervous-system-expansion"]) by["nervous-system-expansion"] = { slug: "nervous-system-expansion", title: "Nervous System Expansion", role: "supportive" };
    return slugs.map(function (s) { return by[s]; }).map(function (x) { return { name: x.title, slug: x.slug }; });
  };
  // Put the shared lists into every engine's subcategories, and give the supportive ones a lighter catalog weight so the weekly picks can reach them.
  (function () {
    var E = root.RH_ENGINES || {};
    Object.keys(E).forEach(function (k) {
      var S = E[k] && E[k].SUBS; if (!S) return;
      Object.keys(S).forEach(function (code) {
        var L = MAP.listFor(code); if (!L.length) return;
        var arr = L.map(function (x) { return [x.title, x.slug]; });
        var d = Object.getOwnPropertyDescriptor(S[code], "acts");
        if (!(d && d.get)) { try { S[code].acts = arr; } catch (e) {} } // MR/BI/EF read their acts from MAP.subs through a getter, updated above
        S[code].actRoles = L.map(function (x) { return x.role; });
        if (MAP.subs[code]) { MAP.subs[code] = L.map(function (x, i) { return { slug: x.slug, title: x.title, role: x.role, weight: x.role === "main" ? (i === 0 ? 1.0 : 0.8) : 0.45, status: "live" }; }); }
      });
    });
    var c = root.RH_CATALOG;
    if (c && c.items) Object.keys(MAIN).forEach(function (code) {
      MAP.listFor(code).forEach(function (x, i) {
        var it = c.items.filter(function (q) { return q.slug === x.slug; })[0]; if (!it) return;
        it.subs = it.subs || {}; var w = x.role === "main" ? (i === 0 ? 1.0 : 0.8) : 0.45;
        if (!(it.subs[code] >= w)) it.subs[code] = w;
      });
    });
  })();
  MAP.applyToCatalog();
  root.RH_ACT_MAP = MAP;
})(typeof window !== "undefined" ? window : globalThis);
