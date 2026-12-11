// node scripts/test-sg-reco.mjs -- Spiritual Gifts recommendations on the My Revolution tab (public/rf-sg-reco.js) and its hooks.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const RECO = require("../public/rf-sg-reco.js");
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok", name); };
const lib = (o) => Object.fromEntries(Object.entries(o).map(([s, title]) => [s, { title, description: "A short description.", wistiaId: "w", cover: `${s}.jpg` }]));

t("payload: only for Spiritual Gifts answers; saves focus, confirmed patterns and live slugs", () => {
    assert.equal(RECO.payload({}), null);
    assert.equal(RECO.payload({ s1_area: { sel: "spiritual-gifts" } }), null);
    const d = lib({ "intuition-activation": "Intuition", "gap-method-wayshower": "Doubt", "creator-within-activation": "Creator" });
    const p = RECO.payload({ mb_struggle: { sel: ["g_doubt"] }, mb_respond: { sel: ["r_talk_out"] }, mb_patterns: { pat: { talk_out: "yes" } } }, d);
    assert.deepEqual(p, { focus: "SG-02", confirmedPatterns: ["talk_out"], recommended: ["intuition-activation", "gap-method-wayshower"] });
});
t("picks are rebuilt from the saved focus and patterns, so a new recording appears with no change", () => {
    const rev = { category: "spiritual-gifts", focus: "SG-04", confirmedPatterns: [], recommended: ["activating-your-channel-to-spirit"] };
    const base = lib({ "activating-your-channel-to-spirit": "Channel", "light-frequency-activation": "Light" });
    assert.deepEqual(RECO.picks(rev, base).map((x) => x.slug), ["activating-your-channel-to-spirit", "light-frequency-activation"]);
    const added = { ...base, "meet-your-guides": { title: "Meet Your Guides Activation", wistiaId: "m" } };
    assert.deepEqual(RECO.picks(rev, added).map((x) => x.slug), ["activating-your-channel-to-spirit", "light-frequency-activation", "meet-your-guides"]);
});
t("saved slugs are used when no focus was saved, and anything missing from the library is skipped", () => {
    const rev = { category: "spiritual-gifts", recommended: ["intuition-activation", "meet-your-guides"] };
    assert.deepEqual(RECO.picks(rev, lib({ "intuition-activation": "Intuition" })).map((x) => x.slug), ["intuition-activation"]);
});
t("cards show the library title, cover and a short description, escaped", () => {
    const html = RECO.html(RECO.picks({ focus: "SG-02" }, { "intuition-activation": { title: "Intuition <b>", description: "x".repeat(300), cover: "c.jpg" }, "gap-method-wayshower": { title: "Doubt" } }));
    assert.match(html, /data-sg-slug="intuition-activation"/); assert.match(html, /Intuition &lt;b&gt;/); assert.match(html, /src="c\.jpg"/);
    assert.equal(html.includes("<b>"), false); assert.match(html, /…/);
});
t("hooks: rf-myrev.js loads the data file, engine and renderer only for Spiritual Gifts, and saves the picks", () => {
    const src = fs.readFileSync("public/rf-myrev.js", "utf8");
    for (const f of ["/rf-sg-config.js", "/rf-sg.js", "/rf-sg-reco.js"]) assert.equal(src.includes(f), true, f);
    assert.match(src, /needsSG\(r\)/); assert.match(src, /RF_SG_RECO\.payload/); assert.match(src, /RF_SG_RECO\.paint/);
    for (const f of ["rf-sg-config.js", "rf-sg.js", "rf-sg-reco.js"]) assert.equal(fs.existsSync(`public/${f}`), true);
});
t("copy: no 'sticky', no italics in the new files", () => {
    for (const f of ["public/rf-sg-reco.js", "public/rf-sg.js", "public/rf-sg-config.js"]) {
        const src = fs.readFileSync(f, "utf8");
        assert.equal(/sticky/i.test(src), false, f); assert.equal(/font-style:\s*italic|<em>|<i>[a-z]/i.test(src), false, f);
    }
});
console.log(`${n} passed`);
