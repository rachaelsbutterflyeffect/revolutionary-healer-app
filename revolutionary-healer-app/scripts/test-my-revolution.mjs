// node scripts/test-my-revolution.mjs -- My Revolution storage rules (lib/myRevolution.js) with an in-memory store.
import assert from "node:assert/strict";
import {
    pickPrimary, saveDraft, confirmRevolution, updateConfirmed, publicView, sanitizeRevolution, defaultTargetDate, themesFromText, fallbackInsights, safeEmail,
} from "../lib/myRevolution.js";

let n = 0;
const tests = [];
const t = (name, fn) => tests.push(Promise.resolve().then(fn).then(() => { n++; console.log("ok", name); }, (e) => { console.error("FAIL", name, e); process.exitCode = 1; }));

function memStore() {
    let seq = 0;
    const rows = [];
    return {
        rows,
        list: async () => rows.map((r) => ({ ...r, meta: JSON.parse(JSON.stringify(r.meta)) })),
        create: async (meta) => { const r = { id: `rec${++seq}`, createdAt: new Date(1700000000000 + seq * 1000).toISOString(), meta: JSON.parse(JSON.stringify(meta)) }; rows.push(r); return r; },
        update: async (id, meta) => { const r = rows.find((x) => x.id === id); r.meta = JSON.parse(JSON.stringify(meta)); return r; },
    };
}
const REV = {
    category: "money-receiving", name: "Open to Receive", goal: "Receive without guilt", outcome: "I say thank you and let it in",
    indicators: [{ id: "receiving", label: "Openness to receiving", baseline: 30 }, { id: "worthy", label: "Feeling worthy", baseline: 40 }, { id: "accept-support", label: "Ability to accept support", baseline: 50 }],
    baseline: 40, holistic: 55, patterns: ["Holding emotional boundaries"], themes: ["receiving", "nonsense"],
};
const NOW = Date.parse("2026-12-07T15:00:00Z");

t("default milestone is 90 calendar days", () => assert.equal(defaultTargetDate("2026-12-07"), "2027-03-07"));
t("autosave keeps one row", async () => {
    const s = memStore();
    await saveDraft(s, { email: "a@b.co", state: { step: 1 }, entry: "new", now: NOW });
    await saveDraft(s, { email: "a@b.co", state: { step: 2 }, now: NOW });
    assert.equal(s.rows.length, 1);
    assert.equal(s.rows[0].meta.state.step, 2);
    assert.equal(s.rows[0].meta.entry, "new");
});
t("confirm reuses the draft row and dates from confirm day", async () => {
    const s = memStore();
    await saveDraft(s, { email: "a@b.co", state: { step: 9 }, entry: "existing", now: NOW });
    const { row, duplicate } = await confirmRevolution(s, { email: "a@b.co", revolution: REV, now: NOW });
    assert.equal(duplicate, false);
    assert.equal(s.rows.length, 1);
    assert.equal(row.meta.startDate, "2026-12-07");
    assert.equal(row.meta.targetDate, "2027-03-07");
    assert.deepEqual(row.meta.revolution.themes, ["receiving"]);
    assert.equal(row.meta.aggregate.targetDays, 90);
    assert.equal(JSON.stringify(row.meta.aggregate).includes("@"), false);
});
t("a second confirm never creates a second Revolution", async () => {
    const s = memStore();
    await confirmRevolution(s, { email: "a@b.co", revolution: REV, now: NOW });
    const again = await confirmRevolution(s, { email: "a@b.co", revolution: { ...REV, name: "Other" }, now: NOW + 86400000 });
    assert.equal(again.duplicate, true);
    assert.equal(s.rows.length, 1);
    assert.equal(s.rows[0].meta.revolution.name, "Open to Receive");
});
t("raced rows: oldest wins, later ones are superseded", async () => {
    const s = memStore();
    await s.create({ email: "a@b.co", status: "draft", state: {} });
    await s.create({ email: "a@b.co", status: "draft", state: {} });
    await confirmRevolution(s, { email: "a@b.co", revolution: REV, now: NOW });
    assert.equal(s.rows[0].meta.status, "confirmed");
    assert.equal(s.rows[1].meta.status, "superseded");
    assert.equal(pickPrimary(await s.list()).duplicates.length, 0);
});
t("autosave after confirm is refused", async () => {
    const s = memStore();
    await confirmRevolution(s, { email: "a@b.co", revolution: REV, now: NOW });
    await assert.rejects(saveDraft(s, { email: "a@b.co", state: {}, now: NOW }), /already confirmed/);
});
t("custom date kept; suggested date follows today until confirmed", async () => {
    const s = memStore();
    const { row } = await confirmRevolution(s, { email: "a@b.co", revolution: { ...REV, customDate: true, targetDate: "2027-05-01" }, now: NOW });
    assert.equal(row.meta.targetDate, "2027-05-01");
    const draft = { id: "x", meta: { status: "draft", state: {} } };
    assert.equal(publicView(draft, Date.parse("2026-12-20T15:00:00Z")).suggestedTargetDate, "2027-03-20");
    const custom = { id: "x", meta: { status: "draft", state: { customDate: true, targetDate: "2027-04-02" } } };
    assert.equal(publicView(custom, Date.parse("2026-12-20T15:00:00Z")).suggestedTargetDate, "2027-04-02");
});
t("refine keeps the start date and the confirmed date unless they changed it", async () => {
    const s = memStore();
    await confirmRevolution(s, { email: "a@b.co", revolution: REV, now: NOW });
    await updateConfirmed(s, { email: "a@b.co", revolution: { ...REV, name: "Letting It In" }, now: NOW + 5 * 86400000 });
    assert.equal(s.rows[0].meta.startDate, "2026-12-07");
    assert.equal(s.rows[0].meta.targetDate, "2027-03-07");
    assert.equal(s.rows[0].meta.revolution.name, "Letting It In");
    await updateConfirmed(s, { email: "a@b.co", revolution: { ...REV, customDate: true, targetDate: "2027-04-10" }, now: NOW + 5 * 86400000 });
    assert.equal(s.rows[0].meta.targetDate, "2027-04-10");
});
t("validation", () => {
    assert.throws(() => sanitizeRevolution({ ...REV, category: "relationships" }), /category/);
    assert.throws(() => sanitizeRevolution({ ...REV, indicators: REV.indicators.slice(0, 2) }), /Three/);
    assert.throws(() => sanitizeRevolution({ ...REV, customDate: true, targetDate: "2026-12-08" }, { startDay: "2026-12-07" }), /between/);
    assert.equal(sanitizeRevolution({ ...REV, baseline: 140 }).baseline, 100);
    assert.equal(safeEmail('a"@b.co'), "");
});
t("written words map to themes", () => {
    assert.deepEqual(themesFromText("I freeze when I go live on Instagram").includes("visibility"), true);
    assert.equal(themesFromText("I soak up everyone else's stuff and say yes when I mean no").includes("boundaries"), true);
});
t("rule-based insights are possibilities in 'you' words", () => {
    const out = fallbackInsights({ gap: { identity: "Guardian", focus: "Money", gap: "You hold back from receiving." }, shifts: [], memories: [{ type: "recurring_pattern", statement: "They say yes when they mean no.", confirmed: true }], chats: [] });
    assert.equal(out.category, "money-receiving");
    assert.equal(out.insights.length, 2);
    assert.match(out.insights[1].text, /^You say yes when you mean no/);
});

// ---- the browser engine (public/rf-myrev.js) with the editable config
import { createRequire } from "node:module";
import fs from "node:fs";
const require = createRequire(import.meta.url);
const E = require("../public/rf-myrev.js");
const CFG = require("../public/rf-myrev-config.js");
const blank = () => ({ answers: {}, ai: {}, acks: {}, insights: [], writtenThemes: [], stagesDone: [] });
t("five categories exactly as named", () => assert.deepEqual(CFG.CATEGORIES.map((c) => c.name), ["Mind & Body", "Spiritual Gifts", "Money & Receiving", "Business & Impact", "Energy & Frequency"]));
t("written answers change later questions", () => {
    const s = blank();
    s.answers.s1_area = { sel: "money-receiving" };
    const before = E.optionsFor(CFG.QUESTIONS.find((q) => q.id === "s2_block"), s, CFG).map((o) => o.id);
    s.answers.s1_change = { text: "Everyone says I should rest but I'm exhausted and nobody helps me", written: E.themesFromText("Everyone says I should rest but I'm exhausted and nobody helps me", CFG) };
    const after = E.optionsFor(CFG.QUESTIONS.find((q) => q.id === "s2_block"), s, CFG).map((o) => o.id);
    assert.notDeepEqual(after, before);
    assert.equal(after[0], "tired");
});
t("an AI follow-up is inserted right after the question it came from", () => {
    const s = blank();
    s.ai[1] = { after: "s1_change", prompt: "What happens?", options: ["a", "b"] };
    const L = E.questionList(s, CFG);
    assert.equal(L[L.indexOf("s1_change") + 1], "ai_1");
});
t("no repeats: 'tried before' is skipped when they already said so; 'help most' needs two picks", () => {
    const s = blank();
    s.writtenThemes = ["tried"];
    assert.equal(E.questionList(s, CFG).includes("s2_tried"), false);
    assert.equal(E.questionList(s, CFG).includes("s4_first"), false);
    s.answers.s4_connected = { sel: ["money", "rest"] };
    assert.equal(E.questionList(s, CFG).includes("s4_first"), true);
});
t("indicators are personal and the baseline is their own ratings", () => {
    const s = blank();
    s.answers.s1_area = { sel: "energy-frequency" };
    s.answers.s1_change = { sel: ["drops"] };
    s.answers.s1_instead = { sel: ["energy"] };
    const a = E.pickIndicators(s, CFG);
    assert.equal(a[0], "steady-energy");
    s.indicators = a;
    s.answers.s2_baseline = { sliders: { [a[0]]: 2, [a[1]]: 4, [a[2]]: 6 } };
    s.answers.s3_a = { sliders: { energy: 3, sleep: 3, emotional: 5, clarity: 5 } };
    const d = E.buildDraft(s, null, CFG);
    assert.equal(d.baseline, 40);
    assert.equal(d.holistic, 40);
    assert.equal(d.indicators.length, 3);
    assert.ok(!E.contributingOptions(s, CFG).some((o) => o.id === "low-energy"));
});
t("milestone is a calendar date 90 days out", () => assert.equal(E.addDays("2026-12-07", CFG.defaultDays), "2027-03-07"));
t("copy: no 'sticky', no italics in the new files", () => {
    for (const f of ["public/rf-myrev.js", "public/rf-myrev.css", "public/rf-myrev-config.js"]) {
        const src = fs.readFileSync(f, "utf8").replace('never the word "sticky"', "");
        assert.equal(/sticky/i.test(src), false, f);
        assert.equal(/font-style:\s*italic|<em>|<i>[a-z]/i.test(src), false, f);
    }
});

const SG_REV = { ...REV, category: "spiritual-gifts", name: "Trust What I Know", themes: ["intuition"], focus: "SG-02", confirmedPatterns: ["talk_out", "nonsense", "talk_out"],
    recommended: ["intuition-activation", "meet-your-guides", "not-a-real-slug", "spirit-connection-activation", "intuition-activation", "gap-method-wayshower"] };
t("Spiritual Gifts picks keep only slugs the data file knows (live or planned), once each, and never titles", () => {
    const r = sanitizeRevolution(SG_REV);
    assert.deepEqual(r.recommended, ["intuition-activation", "meet-your-guides", "gap-method-wayshower"]);
    assert.equal(r.focus, "SG-02");
    assert.deepEqual(r.confirmedPatterns, ["talk_out"]);
});
t("Spiritual Gifts picks are saved and read back with the confirmed Revolution", async () => {
    const s = memStore();
    await confirmRevolution(s, { email: "a@b.co", revolution: SG_REV, now: NOW });
    const v = publicView(s.rows[0]);
    assert.deepEqual(v.revolution.recommended, ["intuition-activation", "meet-your-guides", "gap-method-wayshower"]);
});
t("other categories never store Spiritual Gifts picks", () => {
    const r = sanitizeRevolution({ ...REV, recommended: ["intuition-activation"], focus: "SG-02", confirmedPatterns: ["talk_out"] });
    assert.equal("recommended" in r, false); assert.equal("focus" in r, false); assert.equal("confirmedPatterns" in r, false);
});

await Promise.all(tests);
console.log(n, "passed");
