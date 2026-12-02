import assert from "node:assert/strict";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const hold = require("../public/rh-session-hold.js");
const mig = require("../public/rh-migration.js");

let passed = 0;
async function test(name, fn) {
    try { await fn(); passed++; console.log("ok - " + name); } catch (err) { console.error("FAIL - " + name); console.error(err); process.exitCode = 1; }
}

// Fake clock: later() queues timers, advance() runs them in order and resolves pending promises between.
function rig(over = {}) {
    const r = { t: 1_800_000_000_000, timers: [], calls: [], tracked: [], signedOut: 0, playing: false, activation: false, responses: [], armed: false, shared: 0, loginAt: 0 };
    r.respond = (...list) => { r.responses.push(...list); };
    r.ctl = hold.create({
        fetchSession: async () => { r.calls.push(r.t); const next = r.responses.length > 1 ? r.responses.shift() : r.responses[0]; if (next === "error") throw new Error("offline"); return next; },
        now: () => r.t,
        later: (fn, ms) => { r.timers.push({ at: r.t + ms, fn }); return r.timers.length; },
        decide: (response) => mig.decideMigrationPoll({ response, now: r.t, loginAt: r.loginAt }),
        arm: () => { r.armed = true; }, disarm: () => { r.armed = false; },
        playing: () => r.playing, holding: () => r.playing || r.activation,
        signOut: () => { r.signedOut++; }, track: (k) => r.tracked.push(k),
        sharedLast: () => r.shared, setSharedLast: (x) => { r.shared = x; },
        loginAt: () => r.loginAt, noCookie: () => r.noCookie || 0, setNoCookie: () => { r.noCookie = r.loginAt; },
        ...over,
    });
    r.flush = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); await new Promise((res) => setImmediate(res)); };
    r.advance = async (ms) => {
        const end = r.t + ms;
        for (;;) {
            await r.flush();
            const due = r.timers.filter((x) => x.at <= end).sort((a, b) => a.at - b.at)[0];
            if (!due) break;
            r.timers.splice(r.timers.indexOf(due), 1);
            r.t = Math.max(r.t, due.at);
            due.fn();
        }
        r.t = end;
        await r.flush();
    };
    return r;
}
const OK = { migration: true, reauth: false, ok: true };
const BAD = { migration: true, reauth: true, ok: false };

await test("a failed check while audio plays never signs out, even over 25 minutes of failing keep-alives", async () => {
    const r = rig(); r.playing = true; r.respond(BAD);
    await r.ctl.check();
    for (let i = 0; i < 50; i++) { await r.advance(30_000); await r.ctl.tick(); }
    assert.equal(r.signedOut, 0);
    assert.deepEqual(r.tracked, ["deferred_reauth"]);
    assert.ok(r.calls.length >= 5, "keep-alive kept trying: " + r.calls.length);
});

await test("keep-alive runs about every 5 minutes only while playing, none when idle", async () => {
    const r = rig(); r.respond(OK); r.playing = true;
    await r.ctl.check();
    const base = r.calls.length;
    for (let i = 0; i < 50; i++) { await r.advance(30_000); await r.ctl.tick(); }
    const playingCalls = r.calls.length - base;
    assert.ok(playingCalls >= 4 && playingCalls <= 6, "calls while playing " + playingCalls);
    r.playing = false;
    const before = r.calls.length;
    for (let i = 0; i < 50; i++) { await r.advance(30_000); await r.ctl.tick(); }
    assert.equal(r.calls.length, before);
});

await test("recovery during playback is silent and counted once", async () => {
    const r = rig(); r.playing = true; r.respond(BAD, BAD, OK);
    await r.ctl.check(); await r.ctl.check(); await r.ctl.check();
    assert.equal(r.signedOut, 0);
    assert.deepEqual(r.tracked, ["deferred_reauth", "silent_recovery"]);
});

await test("after playback ends nothing happens until the member touches the screen", async () => {
    const r = rig(); r.playing = true; r.respond(BAD);
    await r.ctl.check();
    r.playing = false; r.activation = false;
    await r.advance(60 * 60 * 1000);
    assert.equal(r.signedOut, 0);
    await r.ctl.maybeRun("visible"); await r.advance(60_000);
    assert.equal(r.signedOut, 0, "a wake or focus alone does not sign out a deferred session");
});

await test("a touch after playback re-checks now, 3 s and 15 s; recovery at 3 s keeps them signed in", async () => {
    const r = rig(); r.playing = true; r.respond(BAD);
    await r.ctl.check();
    r.playing = false;
    r.respond(BAD, OK); r.responses.shift();
    r.ctl.touch(); await r.advance(20_000);
    assert.equal(r.signedOut, 0);
    assert.deepEqual(r.tracked, ["deferred_reauth", "silent_recovery"]);
});

await test("a touch with every re-check failing signs out only after the 15 s retry", async () => {
    const r = rig(); r.playing = true; r.respond(BAD);
    await r.ctl.check(); r.playing = false;
    const start = r.t;
    r.ctl.touch(); await r.advance(2_000); assert.equal(r.signedOut, 0);
    await r.advance(14_000); assert.equal(r.signedOut, 0);
    await r.advance(5_000); assert.equal(r.signedOut, 1);
    assert.ok(r.t - start >= 18_000);
});

await test("a touch while still playing or inside the activation page does not sign out", async () => {
    const r = rig(); r.playing = true; r.respond(BAD);
    await r.ctl.check(); r.ctl.touch(); await r.advance(30_000);
    assert.equal(r.signedOut, 0);
    r.playing = false; r.activation = true; r.ctl.touch(); await r.advance(30_000);
    assert.equal(r.signedOut, 0);
});

await test("a failed check with nothing playing retries at 3 s and 15 s before signing out", async () => {
    const r = rig(); r.respond(BAD);
    await r.ctl.check(); await r.advance(2_000); assert.equal(r.signedOut, 0);
    await r.advance(14_000); assert.equal(r.signedOut, 0);
    await r.advance(3_000); assert.equal(r.signedOut, 1);
});

await test("a failed check that recovers on the 3 s retry is counted and nobody is signed out", async () => {
    const r = rig(); r.respond(BAD, OK);
    await r.ctl.check(); await r.advance(20_000);
    assert.equal(r.signedOut, 0);
    assert.deepEqual(r.tracked, ["silent_recovery"]);
});

await test("a network error is never a sign-out", async () => {
    const r = rig(); r.respond("error");
    await r.ctl.check(); await r.advance(60_000); await r.ctl.touch(); await r.advance(60_000);
    assert.equal(r.signedOut, 0); assert.deepEqual(r.tracked, []);
});

await test("starting playback during the retry window stops the sign-out", async () => {
    const r = rig(); r.respond(BAD);
    await r.ctl.check(); await r.advance(2_000);
    r.playing = true; await r.advance(30_000);
    assert.equal(r.signedOut, 0);
    assert.deepEqual(r.tracked, ["deferred_reauth"]);
});

await test("a fresh login is never cleared in the first two minutes", async () => {
    const r = rig(); r.loginAt = r.t - 5_000; r.respond(BAD, BAD, BAD);
    await r.ctl.check(); await r.advance(10_000);
    assert.equal(r.signedOut, 0);
});

await test("wake from sleep (a long timer gap) checks right away; two tabs do not both check", async () => {
    const r = rig(); r.respond(OK);
    await r.ctl.check(); const base = r.calls.length;
    r.t += 10 * 60 * 1000;
    await r.ctl.tick();
    assert.equal(r.calls.length, base + 1);
    const r2 = rig(); r2.respond(OK); r2.shared = r2.t - 5_000;
    assert.equal(await r2.ctl.maybeRun("visible"), "throttled");
    assert.equal(r2.calls.length, 0);
    r2.t += 30_000;
    await r2.ctl.maybeRun("visible"); assert.equal(r2.calls.length, 1);
});

await test("migration off disarms and never signs out", async () => {
    const r = rig(); r.armed = true; r.respond({ migration: false, reauth: false, ok: false });
    await r.ctl.check(); await r.advance(60_000);
    assert.equal(r.armed, false); assert.equal(r.signedOut, 0);
});

await test("a browser that cannot keep the session cookie is not kicked every few minutes (Nicky's pattern)", async () => {
    const r = rig(); r.loginAt = r.t - 1_000; r.respond(BAD);
    await r.ctl.check(); await r.advance(10_000);
    assert.equal(r.noCookie, r.loginAt, "marked after the fresh-login retry also failed");
    assert.deepEqual(r.tracked, ["cookie_blocked"]);
    await r.advance(3 * 60 * 1000);
    for (let i = 0; i < 6; i++) { await r.ctl.maybeRun("visible"); r.t += 11 * 60 * 1000; await r.advance(40_000); }
    r.ctl.touch(); await r.advance(30_000);
    assert.equal(r.signedOut, 0);
    assert.deepEqual(r.tracked, ["cookie_blocked"], "counted once");
});

await test("a cookie-less browser still ends at its own 5 days, and a new login starts fresh", async () => {
    const r = rig(); r.loginAt = r.t - 1_000; r.respond(BAD);
    await r.ctl.check(); await r.advance(10_000);
    r.t += 5 * 24 * 60 * 60 * 1000 + 60_000;
    await r.ctl.check(); await r.advance(40_000);
    assert.equal(r.signedOut, 1);
    const r2 = rig(); r2.loginAt = r2.t - 1_000; r2.noCookie = r2.t - 999_999; r2.respond(BAD);
    await r2.ctl.check(); await r2.advance(10_000);
    assert.equal(r2.noCookie, r2.loginAt, "an old mark does not carry over to a new login");
});

await test("a working cookie is never marked", async () => {
    const r = rig(); r.loginAt = r.t - 1_000; r.respond(BAD, OK);
    await r.ctl.check(); await r.advance(10_000);
    assert.equal(r.noCookie || 0, 0); assert.deepEqual(r.tracked, []);
});

console.log(passed + " passed");
