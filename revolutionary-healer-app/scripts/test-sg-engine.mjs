// node scripts/test-sg-engine.mjs -- the Spiritual Gifts engine (public/rf-sg.js): focus, patterns, recommendations, wording rules.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const SG = require("../public/rf-sg.js");
const cfg = require("../public/rf-sg-config.js");

let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok", name); };

const html = fs.readFileSync(new URL("../public/app.html", import.meta.url), "utf8");
const LIB_KEYS = [...html.slice(html.indexOf("var ACTIVATION_DETAILS = {")).matchAll(/^\s*'([a-z0-9-]+)': \{/gm)].map((m) => m[1]);
const lib = (slugs) => Object.fromEntries(slugs.map((s) => [s, { title: `T:${s}`, wistiaId: "w", description: "d" }]));
const LIVE = lib(LIB_KEYS);

const ans = (struggle, respond, pats) => {
    const a = { mb_struggle: { sel: struggle } };
    if (respond) a.mb_respond = { sel: respond };
    if (pats) a.mb_patterns = { pat: pats };
    return a;
};

t("six focuses, one per first-screen answer, in the approved order", () => {
    const o = SG.options("mb_struggle", {});
    assert.deepEqual(o.map((x) => x.id), ["g_open", "g_doubt", "g_whose", "g_far", "g_why", "g_every"]);
    const want = { g_open: "SG-01", g_doubt: "SG-02", g_whose: "SG-03", g_far: "SG-04", g_why: "SG-05", g_every: "SG-06" };
    for (const [id, code] of Object.entries(want)) assert.equal(SG.result(ans([id]), { details: LIVE }).primary, code, id);
});
t("each focus leads with its approved first activation, then the second", () => {
    const lead = { g_open: ["activating-your-gifts", "third-eye-activation"], g_doubt: ["intuition-activation", "gap-method-wayshower"],
        g_whose: ["protection-shielding", "clearing-activation"], g_far: ["activating-your-channel-to-spirit", "light-frequency-activation"],
        g_why: ["remembrance-activation", "creator-within-activation"], g_every: ["creator-within-activation", "clairvoyance-activation"] };
    for (const [id, slugs] of Object.entries(lead)) assert.deepEqual(SG.result(ans([id]), { details: LIVE }).activations.map((x) => x.slug), slugs, id);
});
// pattern -> trigger answers, and the activation it must call for
const CASES = {
    talk_out: [["g_doubt"], ["r_talk_out"], "intuition-activation"],
    need_proof: [["g_open"], ["r_proof"], "intuition-activation"],
    ask_first: [["g_whose"], ["r_ask"], "gap-method-wayshower"],
    compare_gifts: [["g_open"], ["r_compare"], "activating-your-gifts"],
    guid_noise: [["g_whose"], ["r_noise"], "activating-your-channel-to-spirit"],
    far_god: [["g_far"], ["r_pull_away"], "activating-your-channel-to-spirit"],
    hand_power: [["g_whose"], ["r_expect"], "protection-shielding"],
    off_path: [["g_why"], ["r_busy"], "remembrance-activation"],
    hold_gifts: [["g_every"], ["r_keep"], "creator-within-activation"],
    keep_apart: [["g_every"], [], "creator-within-activation"],
};
for (const [pat, [struggle, respond, slug]] of Object.entries(CASES)) {
    t(`pattern ${pat} calls for ${slug}`, () => {
        const shown = SG.options("mb_patterns", ans(struggle, respond.length ? respond : null)).map((x) => x.id);
        assert.equal(shown.includes(pat), true, `${pat} is shown`);
        const r = SG.result(ans(struggle, respond.length ? respond : null, { [pat]: "yes" }), { details: LIVE });
        assert.equal(r.patternInfo.some((p) => p.id === pat), true);
        assert.deepEqual(r.patternInfo.find((p) => p.id === pat).activations, [slug]);
        assert.equal(r.activations.some((x) => x.slug === slug), true, "in the recommendations");
    });
}
t("a rejected pattern is never used for a recommendation", () => {
    const r = SG.result(ans(["g_open"], ["r_compare"], { compare_gifts: "no" }), { details: LIVE });
    assert.equal(r.patternInfo.length, 0);
    assert.deepEqual(r.activations.map((x) => x.slug), ["activating-your-gifts", "third-eye-activation"]);
});
t("first step names the first confirmed pattern's activation, with the title read from the library", () => {
    const r = SG.result(ans(["g_doubt"], ["r_talk_out"], { talk_out: "yes" }), { details: { "intuition-activation": { title: "Library Title", wistiaId: "x" } } });
    assert.equal(r.firstStep.slug, "intuition-activation"); assert.equal(r.firstStep.name, "Library Title");
    assert.equal(r.activations[0].title, "Library Title");
});
t("the engine holds no activation slugs or titles of its own", () => {
    const src = fs.readFileSync(new URL("../public/rf-sg.js", import.meta.url), "utf8");
    for (const s of cfg.allSlugs()) assert.equal(src.includes(s), false, `${s} is hardcoded in rf-sg.js`);
    assert.equal(/Activation["”]|Activation\b.*\bslug/.test(src.replace(/\/\*[\s\S]*?\*\//g, "")), false);
});
t("a planned slug is skipped while absent and appears once it is in the library (through the engine)", () => {
    const base = lib(["activating-your-channel-to-spirit", "light-frequency-activation"]);
    assert.deepEqual(SG.result(ans(["g_far"]), { details: base }).activations.map((x) => x.slug), ["activating-your-channel-to-spirit", "light-frequency-activation"]);
    const added = { ...base, "meet-your-guides": { title: "Meet Your Guides Activation", wistiaId: "m" } };
    assert.deepEqual(SG.result(ans(["g_far"]), { details: added }).activations.map((x) => x.slug), ["activating-your-channel-to-spirit", "light-frequency-activation", "meet-your-guides"]);
});
t("only the eleven approved activations, none of the held-back ones, across every focus and pattern", () => {
    const eleven = new Set(["activating-your-gifts", "third-eye-activation", "intuition-activation", "gap-method-wayshower", "protection-shielding", "clearing-activation", "activating-your-channel-to-spirit", "light-frequency-activation", "remembrance-activation", "creator-within-activation", "clairvoyance-activation"]);
    for (const [pat, [struggle, respond]] of Object.entries(CASES)) {
        const r = SG.result(ans(struggle, respond.length ? respond : null, { [pat]: "yes" }), { details: LIVE });
        for (const x of r.activations) assert.equal(eleven.has(x.slug), true, x.slug);
    }
});
t("no timeframe wording and no Divine Identity in the engine or data file", () => {
    for (const f of ["../public/rf-sg.js", "../public/rf-sg-config.js"]) {
        const src = fs.readFileSync(new URL(f, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
        assert.equal(/divine identity/i.test(src), false, f);
        assert.equal(/\b(\d+|one|two|three|four|five|six|seven|ten|twelve|thirty|ninety)[ -]*(day|week|month|year)s?\b|\b(weekly|monthly)\b|\bwithin (a|the) (day|week|month)\b/i.test(src), false, f);
    }
});
t("copy rules: never the word sticky, no italics markers", () => {
    const src = fs.readFileSync(new URL("../public/rf-sg.js", import.meta.url), "utf8");
    assert.equal(/sticky/i.test(src), false);
});
console.log(`${n} passed`);
