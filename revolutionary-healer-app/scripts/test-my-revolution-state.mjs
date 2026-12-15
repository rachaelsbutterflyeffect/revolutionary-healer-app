// node scripts/test-my-revolution-state.mjs: server-side My Revolution save/load logic (no network).
import assert from "node:assert/strict";
import { buildMeta, cleanKeys, createMemoryMyRevolutionStore, META_LIMIT, normEmail, summarize } from "../lib/myRevolutionState.js";

const rec = JSON.stringify({ status: "confirmed", confirmedAt: "2026-12-14T14:30:00.000Z", startDate: "2026-12-14", revolution: { name: "The Steady Receiver" } });
const res = JSON.stringify({ name: "The Steady Receiver", areaLabel: "Money", category: "money-receiving", together: "Receiving with ease", goal: "Raise prices",
  taxonomy: { primary: "money", paths: [{ path: "money", subcategoryName: "Receiving" }] },
  reco: { queue: [{ slug: "magnetic-field", title: "Magnetic Field" }, { slug: "grounding" }, { slug: "grounding" }] } });

// only known string keys are kept
const c = cleanKeys({ "@rec": rec, mm_app_results: res, rh_member_email: "x", evil: "y", rh90_ci: 5 });
assert.deepEqual(Object.keys(c.keys).sort(), ["@rec", "mm_app_results"]);
assert.ok(cleanKeys({}).error);
assert.ok(cleanKeys(null).error);

// summary for the owner
const s = summarize(c.keys);
assert.equal(s.finished, true);
assert.equal(s.revolution, "The Steady Receiver");
assert.equal(s.section, "Money");
assert.equal(s.subcategory, "Receiving");
assert.equal(s.finishedAt, "2026-12-14T14:30:00.000Z");
assert.deepEqual(s.recommendedActivations.map((a) => a.slug), ["magnetic-field", "grounding"]);

// size limit: long logs are trimmed, never over the Airtable limit
const big = JSON.stringify(Array.from({ length: 750 }, (_, i) => ({ d: "2026-12-" + i, ans: "x".repeat(20) })));
assert.ok(big.length > 30000 && big.length < 40000);
const meta = buildMeta("A@B.com", { "@rec": rec, mm_daily_logs: big, rh90_events: big, mm_open_days: big });
assert.ok(meta && meta.length <= META_LIMIT);
assert.equal(JSON.parse(meta).memberEmail, "a@b.com");
assert.equal(normEmail(' "Me"@x.com '), "me@x.com");

// one row per member, later saves replace it
const store = createMemoryMyRevolutionStore();
await Promise.all([store.save("a@b.com", c.keys, 1000), store.save("A@b.com", { ...c.keys, mm_first_name: "Ana" }, 2000)]);
assert.equal(store.rows.length, 1);
assert.equal((await store.get("a@b.com")).keys.mm_first_name, "Ana");
assert.equal(await store.get("other@b.com"), null);
console.log("my-revolution state: ok");
