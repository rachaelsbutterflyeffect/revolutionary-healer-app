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

await Promise.all(tests);
console.log(n, "passed");
