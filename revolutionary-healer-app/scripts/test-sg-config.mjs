// node scripts/test-sg-config.mjs -- Spiritual Gifts recommendation data (public/rf-sg-config.js) against the member library.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const cfg = require("../public/rf-sg-config.js");

let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok", name); };

// The member library: the keys of ACTIVATION_DETAILS in public/app.html (the library members see).
const html = fs.readFileSync(new URL("../public/app.html", import.meta.url), "utf8");
const start = html.indexOf("var ACTIVATION_DETAILS = {");
assert.ok(start > 0, "ACTIVATION_DETAILS not found in app.html");
const LIB_KEYS = new Set([...html.slice(start).matchAll(/^\s*'([a-z0-9-]+)': \{/gm)].map((m) => m[1]));
const fakeLib = (slugs) => Object.fromEntries(slugs.map((s) => [s, { title: `Title of ${s}`, description: "d", wistiaId: "abc123", cover: `cover-${s}.jpg` }]));
const LIVE = fakeLib([...LIB_KEYS]);

const SUBS = {
    "SG-01": ["activating-your-gifts", "third-eye-activation"],
    "SG-02": ["intuition-activation", "gap-method-wayshower"],
    "SG-03": ["protection-shielding", "clearing-activation"],
    "SG-04": ["activating-your-channel-to-spirit", "light-frequency-activation"],
    "SG-05": ["remembrance-activation", "creator-within-activation"],
    "SG-06": ["creator-within-activation", "clairvoyance-activation"],
};
const PATTERNS = {
    talk_out: "intuition-activation", need_proof: "intuition-activation", ask_first: "gap-method-wayshower", compare_gifts: "activating-your-gifts",
    guid_noise: "activating-your-channel-to-spirit", far_god: "activating-your-channel-to-spirit", hand_power: "protection-shielding",
    off_path: "remembrance-activation", hold_gifts: "creator-within-activation", keep_apart: "creator-within-activation",
};
const PLANNED = {
    "SG-04": ["meet-your-guides", "10-min-star-healing-activation"], "SG-03": ["clearing-religious-vows-contracts"], "SG-05": ["soul-retrieval", "12-strand-dna-activation"],
    "SG-01": ["pineal-gland-activation"], "SG-06": ["crystalline-dragon-activation"],
};

t("six focuses, in order, live activations lead first exactly as approved", () => {
    assert.deepEqual(Object.keys(cfg.SUBCATEGORY_ACTIVATIONS), Object.keys(SUBS));
    for (const [code, slugs] of Object.entries(SUBS)) {
        const live = cfg.SUBCATEGORY_ACTIVATIONS[code].filter((x) => !x.planned).map((x) => x.slug);
        assert.deepEqual(live, slugs, code);
        // planned slugs never sit ahead of a live one
        const firstPlanned = cfg.SUBCATEGORY_ACTIVATIONS[code].findIndex((x) => x.planned);
        if (firstPlanned >= 0) assert.equal(firstPlanned >= live.length, true, `${code} planned after live`);
    }
});
t("pattern to activation mapping is exactly as approved", () => {
    assert.deepEqual(Object.keys(cfg.PATTERN_ACTIVATIONS).sort(), Object.keys(PATTERNS).sort());
    for (const [p, s] of Object.entries(PATTERNS)) assert.deepEqual(cfg.patternSlugs(p), [s], p);
});
t("planned slugs are exactly the seven approved, each under its own focus", () => {
    const got = {};
    for (const [code, list] of Object.entries(cfg.SUBCATEGORY_ACTIVATIONS)) { const p = list.filter((x) => x.planned).map((x) => x.slug); if (p.length) got[code] = p; }
    assert.deepEqual(got, PLANNED);
    assert.equal(cfg.plannedSlugs().length, 7);
});
t("spirit-connection-activation is not in the config at all", () => {
    assert.equal(cfg.allSlugs().includes("spirit-connection-activation"), false);
    assert.equal(fs.readFileSync(new URL("../public/rf-sg-config.js", import.meta.url), "utf8").includes("spirit-connection"), false);
});
t("every non-planned slug is in the member library (ACTIVATION_DETAILS in app.html)", () => {
    for (const s of cfg.allSlugs()) if (!cfg.plannedSlugs().includes(s)) assert.equal(LIB_KEYS.has(s), true, `${s} missing from the member library`);
});
t("no planned slug is in the library yet, so all seven are skipped today", () => {
    for (const s of cfg.plannedSlugs()) assert.equal(LIB_KEYS.has(s), false, `${s} is now in the library: it will be offered`);
    for (const code of Object.keys(SUBS)) for (const p of cfg.assemble({ primary: code }, LIVE)) assert.equal(cfg.plannedSlugs().includes(p.slug), false);
});
t("the config stores no titles, covers or media", () => {
    for (const m of [cfg.SUBCATEGORY_ACTIVATIONS, cfg.PATTERN_ACTIVATIONS]) for (const list of Object.values(m)) for (const x of list) assert.deepEqual(Object.keys(x).sort(), x.planned ? ["planned", "slug"] : ["slug"]);
});
t("title, cover and media are read from the library at runtime", () => {
    const r = cfg.resolve("intuition-activation", { "intuition-activation": { title: "Renamed Intuition", wistiaId: "w1", cover: "c.jpg", description: "x" } });
    assert.equal(r.title, "Renamed Intuition"); assert.equal(r.cover, "c.jpg");
    assert.deepEqual(r.media, { type: "wistia", id: "w1", embed: "https://fast.wistia.net/embed/iframe/w1" });
});
t("a planned slug is skipped when absent and used when present, with no other change", () => {
    const base = fakeLib(["intuition-activation", "gap-method-wayshower", "activating-your-channel-to-spirit", "light-frequency-activation"]);
    const absent = cfg.assemble({ primary: "SG-04" }, base).map((x) => x.slug);
    assert.deepEqual(absent, ["activating-your-channel-to-spirit", "light-frequency-activation"]);
    // someone adds the recording to the library; nothing else changes
    const added = { ...base, "meet-your-guides": { title: "Meet Your Guides Activation", wistiaId: "mg1" } };
    const present = cfg.assemble({ primary: "SG-04" }, added);
    assert.deepEqual(present.map((x) => x.slug), ["activating-your-channel-to-spirit", "light-frequency-activation", "meet-your-guides"]);
    assert.equal(present[2].title, "Meet Your Guides Activation");
    assert.equal(cfg.isLive("meet-your-guides", base), false); assert.equal(cfg.isLive("meet-your-guides", added), true);
});
t("a planned slug also works for patterns: skipped when absent, lead when present", () => {
    // pretend a pattern gets a planned lead in front; the same skip/use rule applies through firstLive
    const lib = fakeLib(["intuition-activation"]);
    assert.equal(cfg.firstLive(["meet-your-guides", "intuition-activation"], lib), "intuition-activation");
    assert.equal(cfg.firstLive(["meet-your-guides", "intuition-activation"], { ...lib, "meet-your-guides": { title: "Meet Your Guides" } }), "meet-your-guides");
});
t("recommendations: main focus lead first, then confirmed patterns, then supporting focus, never repeated, at most four", () => {
    const r = cfg.assemble({ primary: "SG-02", patterns: ["hold_gifts", "far_god", "off_path"], support: "SG-05" }, LIVE).map((x) => x.slug);
    assert.deepEqual(r, ["intuition-activation", "creator-within-activation", "activating-your-channel-to-spirit", "remembrance-activation"]);
    const one = cfg.assemble({ primary: "SG-06" }, LIVE).map((x) => x.slug);
    assert.deepEqual(one, ["creator-within-activation", "clairvoyance-activation"]);
    const dup = cfg.assemble({ primary: "SG-02", patterns: ["talk_out"] }, LIVE).map((x) => x.slug);
    assert.deepEqual(dup, ["intuition-activation", "gap-method-wayshower"]);
});
t("only the eleven approved Spiritual Gifts activations are ever offered today", () => {
    const eleven = new Set(Object.values(SUBS).flat());
    assert.equal(eleven.size, 11);
    for (const code of Object.keys(SUBS)) for (const p of Object.keys(PATTERNS)) for (const x of cfg.assemble({ primary: code, patterns: [p], support: code }, LIVE)) assert.equal(eleven.has(x.slug), true, x.slug);
});
t("never offers the held-back activations by name, even when they are in the library", () => {
    for (const bad of ["spirit-connection-activation"]) assert.equal(cfg.allSlugs().includes(bad), false);
});
console.log(`${n} passed`);
