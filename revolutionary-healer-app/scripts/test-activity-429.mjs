// Activity 429 fix: server burst rule + client backoff, queue kept, no retry loop.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { burstCheck, BURST_LIMIT } from "../lib/activity.js";
const require = createRequire(import.meta.url);
const { createClient } = require("../public/rh-activity.js");

const device = "00000000-0000-4000-8000-000000000001";
let passed = 0;
async function test(name, fn) { await fn(); passed++; console.log("ok -", name); }

await test("server lets a normal burst through: 6 batches a minute per device, the 7th waits", () => {
    const t0 = 1_000_000;
    let recent = [];
    // My Revolution sends up to 4 batches in a row, then the member moves screens.
    for (let i = 0; i < BURST_LIMIT; i++) {
        const r = burstCheck(recent, t0 + i * 300);
        assert.equal(r.allowed, true, "batch " + (i + 1));
        recent = r.recent; recent.push(t0 + i * 300);
    }
    assert.equal(burstCheck(recent, t0 + 5000).allowed, false);
    assert.equal(burstCheck(recent, t0 + 60001).allowed, true);
});

await test("old rule would have refused the 2nd batch 1 s later", async () => {
    const { rateAllows } = await import("../lib/activity.js");
    assert.equal(rateAllows(1_000_000, 1_001_000), false);
});

function makeClient(sendImpl, store) {
    let clock = 1_000_000;
    const timers = [];
    const c = createClient({
        deviceId: device,
        now: () => clock,
        schedule: (fn, ms) => { timers.push({ fn, at: clock + ms }); return 1; },
        send: sendImpl,
        storage: store,
    });
    return {
        c, timers,
        advance: (ms) => { clock += ms; },
        now: () => clock,
        runDue: async () => {
            const due = timers.filter((x) => x.at <= clock);
            for (const d of due) { timers.splice(timers.indexOf(d), 1); await d.fn(); }
        },
    };
}

await test("a 429 keeps the events, waits longer each time, and does not retry every 15 s", async () => {
    const calls = [];
    let refuse = true;
    const h = makeClient(async (batch) => {
        calls.push({ at: h.now(), n: batch.length });
        if (refuse) { const e = new Error("retry"); e.status = 429; e.retryAfterMs = 20000; throw e; }
        return { ok: true };
    });
    h.c.startPlay("grounding", "00000000-0000-4000-8000-000000000002", 0, 120);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(calls.length, 1);
    // Page keeps asking to send while refused: no extra requests go out.
    for (let i = 0; i < 5; i++) { h.advance(3000); await h.c.flush(true); }
    assert.equal(calls.length, 1, "no sends while waiting after a 429");
    // Retry-After 20 s is respected (first wait at least 20 s).
    h.advance(10000); await h.runDue();
    assert.equal(calls.length, 2, "retried once after the wait");
    const gap1 = calls[1].at - calls[0].at;
    assert.ok(gap1 >= 20000, "wait " + gap1);
    h.advance(20000); await h.runDue();
    if (calls.length === 2) { h.advance(25000); await h.runDue(); }
    assert.equal(calls.length, 3);
    const gap2 = calls[2].at - calls[1].at;
    assert.ok(gap2 >= 30000, "second wait grows: " + gap2);
    refuse = false;
    h.advance(70000); await h.runDue();
    assert.ok(calls.length >= 4);
    assert.equal(calls[calls.length - 1].n, 1, "the kept event was sent");
});

await test("unsent events survive a page close in storage and go out on the next visit", async () => {
    let saved = [];
    const store = { load: () => saved, save: (q) => { saved = JSON.parse(JSON.stringify(q)); } };
    const a = makeClient(async () => { const e = new Error("down"); e.status = 503; throw e; }, store);
    a.c.startPlay("grounding", "00000000-0000-4000-8000-000000000003", 0, 120);
    await new Promise((r) => setTimeout(r, 0));
    a.c.save();
    assert.equal(saved.length, 1);
    const sent = [];
    const b = makeClient(async (batch) => { sent.push(...batch); return { ok: true }; }, store);
    b.c.restore();
    await b.c.flush(true);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].event, "activation_play");
});

await test("a batch the server will never accept (400) is dropped instead of retried forever", async () => {
    let calls = 0;
    const h = makeClient(async () => { calls++; const e = new Error("bad"); e.status = 400; throw e; });
    h.c.startPlay("grounding", "00000000-0000-4000-8000-000000000004", 0, 120);
    await new Promise((r) => setTimeout(r, 0));
    assert.equal(calls, 1);
    assert.equal(h.timers.length, 0);
    h.advance(60000); await h.c.flush(true);
    assert.equal(calls, 1);
});

console.log(passed + " passed");
