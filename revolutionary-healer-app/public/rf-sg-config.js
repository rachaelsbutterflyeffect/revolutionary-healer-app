/* Spiritual Gifts recommendations: the ONE editable data file (MY_REVOLUTION_ASSESSMENT).
 *
 * What lives here: which activations each Spiritual Gifts focus (SG-01 to SG-06) points to, and which activation
 * each recurring gift pattern points to. Nothing else. Questions and scoring live in public/rf-sg.js.
 *
 * Rules for edits:
 *   - Everything is keyed by activation slug, the same slug the member library uses (ACTIVATION_DETAILS).
 *   - No titles, covers or media are stored here. They are read at runtime from the member library, so a rename or
 *     a new cover in the library shows up here with no change to this file.
 *   - Order matters. The first entry in a list is the lead and is offered first.
 *   - "planned: true" marks a slug whose recording is not in the library yet. A slug that is not in the library is
 *     silently skipped. The moment a recording is added to ACTIVATION_DETAILS it is offered, with no other change.
 *     (The flag is a note for people; the library is what decides.)
 * Loaded in the browser only when MY_REVOLUTION_ASSESSMENT allows the member; also readable by node tests and the server.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root && root.document) root.RF_SG_CONFIG = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Focus code -> activations, lead first. Planned slugs sit after the live ones.
  var SUBCATEGORY_ACTIVATIONS = {
    "SG-01": [{ slug: "activating-your-gifts" }, { slug: "third-eye-activation" }, { slug: "pineal-gland-activation", planned: true }],
    "SG-02": [{ slug: "intuition-activation" }, { slug: "gap-method-wayshower" }],
    "SG-03": [{ slug: "protection-shielding" }, { slug: "clearing-activation" }, { slug: "clearing-religious-vows-contracts", planned: true }],
    "SG-04": [{ slug: "activating-your-channel-to-spirit" }, { slug: "light-frequency-activation" }, { slug: "meet-your-guides", planned: true }, { slug: "10-min-star-healing-activation", planned: true }],
    "SG-05": [{ slug: "remembrance-activation" }, { slug: "creator-within-activation" }, { slug: "soul-retrieval", planned: true }, { slug: "12-strand-dna-activation", planned: true }],
    "SG-06": [{ slug: "creator-within-activation" }, { slug: "clairvoyance-activation" }, { slug: "crystalline-dragon-activation", planned: true }]
  };

  // Recurring gift pattern id -> the activation that speaks to it, lead first.
  var PATTERN_ACTIVATIONS = {
    talk_out: [{ slug: "intuition-activation" }],
    need_proof: [{ slug: "intuition-activation" }],
    ask_first: [{ slug: "gap-method-wayshower" }],
    compare_gifts: [{ slug: "activating-your-gifts" }],
    guid_noise: [{ slug: "activating-your-channel-to-spirit" }],
    far_god: [{ slug: "activating-your-channel-to-spirit" }],
    hand_power: [{ slug: "protection-shielding" }],
    off_path: [{ slug: "remembrance-activation" }],
    hold_gifts: [{ slug: "creator-within-activation" }],
    keep_apart: [{ slug: "creator-within-activation" }]
  };

  var WISTIA_EMBED_BASE = "https://fast.wistia.net/embed/iframe/";
  var MAX_PICKS = 4;

  function slugsOf(list) { return (list || []).map(function (x) { return x.slug; }); }
  function subSlugs(code) { return slugsOf(SUBCATEGORY_ACTIVATIONS[code]); }
  function patternSlugs(id) { return slugsOf(PATTERN_ACTIVATIONS[id]); }

  function libraryOf(details) {
    if (details) return details;
    var g = typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : null);
    return (g && g.ACTIVATION_DETAILS) || {};
  }

  // One activation as the app shows it, read from the member library at this moment. null when it is not in the library.
  function resolve(slug, details) {
    var lib = libraryOf(details), a = lib && Object.prototype.hasOwnProperty.call(lib, slug) ? lib[slug] : null;
    if (!a || !a.title) return null;
    return {
      slug: slug,
      title: a.title,
      tagline: a.tagline || "",
      description: a.description || "",
      cover: a.cover || "",
      media: a.wistiaId ? { type: "wistia", id: a.wistiaId, embed: WISTIA_EMBED_BASE + a.wistiaId } : null,
      whatFor: a.whatFor || "",
      whenToUse: Array.isArray(a.whenToUse) ? a.whenToUse.slice() : []
    };
  }
  function isLive(slug, details) { return !!resolve(slug, details); }
  function firstLive(slugs, details) {
    for (var i = 0; i < (slugs || []).length; i++) if (isLive(slugs[i], details)) return slugs[i];
    return "";
  }

  // The recommendation list for a member: the main focus's lead first, then what each confirmed pattern calls for
  // (at most two patterns), then the supporting focus's lead, then more from the main focus until there are three.
  // Anything not in the library is skipped. Returns resolved activations, at most four.
  function assemble(plan, details) {
    plan = plan || {};
    var out = [];
    function add(slug) { if (slug && !out.some(function (x) { return x === slug; })) out.push(slug); }
    var main = subSlugs(plan.primary);
    add(firstLive(main, details));
    (plan.patterns || []).slice(0, 2).forEach(function (id) { add(firstLive(patternSlugs(id), details)); });
    if (plan.support) add(firstLive(subSlugs(plan.support), details));
    main.forEach(function (s) { if (out.length < 3 && isLive(s, details)) add(s); });
    return out.slice(0, MAX_PICKS).map(function (s) { return resolve(s, details); });
  }

  // Every slug this file can ever recommend, live or planned. The server uses this to accept only known slugs.
  function allSlugs() {
    var seen = {}, out = [];
    [SUBCATEGORY_ACTIVATIONS, PATTERN_ACTIVATIONS].forEach(function (m) {
      Object.keys(m).forEach(function (k) { slugsOf(m[k]).forEach(function (s) { if (!seen[s]) { seen[s] = 1; out.push(s); } }); });
    });
    return out;
  }
  function plannedSlugs() {
    var seen = {}, out = [];
    [SUBCATEGORY_ACTIVATIONS, PATTERN_ACTIVATIONS].forEach(function (m) {
      Object.keys(m).forEach(function (k) { m[k].forEach(function (x) { if (x.planned && !seen[x.slug]) { seen[x.slug] = 1; out.push(x.slug); } }); });
    });
    return out;
  }

  return {
    SUBCATEGORY_ACTIVATIONS: SUBCATEGORY_ACTIVATIONS, PATTERN_ACTIVATIONS: PATTERN_ACTIVATIONS, MAX_PICKS: MAX_PICKS,
    subSlugs: subSlugs, patternSlugs: patternSlugs, resolve: resolve, isLive: isLive, firstLive: firstLive,
    assemble: assemble, allSlugs: allSlugs, plannedSlugs: plannedSlugs
  };
});
