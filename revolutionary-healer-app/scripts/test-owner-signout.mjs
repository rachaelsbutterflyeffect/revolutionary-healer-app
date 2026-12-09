import assert from "node:assert/strict";
import { clearRevokedCache, createMemorySessionStore, ensureAccess, issueLoginSession, refreshLoginSession, sessionBody, OWNER_EMAIL, REVOKED_CHECK_MS } from "../lib/sessions.js";
import { ownerSignOutActivity, signOutAllMembers, signOutMember } from "../lib/ownerSignout.js";
import { validateActivityEvent } from "../lib/activity.js";

const env = { SESSION_SECRET: "test-secret-value-0123456789abcdef", NODE_ENV: "test" };
const now = 1_700_000_000_000;
let passed = 0;
async function it(name, fn) { try { await fn(); passed++; console.log("ok - " + name); } catch (e) { console.error("FAIL - " + name); console.error(e); process.exitCode = 1; } }

await it("signs out one member: every unrevoked session gets revokedAt, others untouched", async () => {
    const store = createMemorySessionStore();
    const a = await issueLoginSession("member@example.com", store, env, now);
    await issueLoginSession("member@example.com", store, env, now + 10);
    await issueLoginSession("other@example.com", store, env, now);
    const r = await signOutMember({ email: " Member@Example.com ", store, now: now + 100 });
    assert.deepEqual(r, { ok: true, email: "member@example.com", sessionsRevoked: 2 });
    assert.equal(store.rows.filter((x) => x.memberEmail === "member@example.com").every((x) => x.revokedAt === now + 100), true);
    assert.equal(store.rows.find((x) => x.memberEmail === "other@example.com").revokedAt, null);
    const after = await refreshLoginSession({ refreshToken: a.refreshToken, store, env, now: now + 200, entitled: async () => true });
    assert.equal(after.ok, false);
    const again = await signOutMember({ email: "member@example.com", store, now: now + 300 });
    assert.equal(again.sessionsRevoked, 0);
});

await it("refuses a bad email and never touches the store", async () => {
    const store = createMemorySessionStore();
    let called = false;
    const spy = { ...store, revokeEmail: async () => { called = true; return 0; } };
    assert.equal((await signOutMember({ email: 'x"@y', store: spy })).ok, false);
    assert.equal((await signOutMember({ email: "", store: spy })).ok, false);
    assert.equal(called, false);
});

await it("sign out all: same revokeEmail per member, skips the owner, returns counts", async () => {
    const store = createMemorySessionStore();
    await issueLoginSession("a@example.com", store, env, now);
    await issueLoginSession("b@example.com", store, env, now);
    await issueLoginSession("b@example.com", store, env, now);
    await issueLoginSession(OWNER_EMAIL, store, env, now);
    const calls = [];
    const spy = { ...store, revokeEmail: async (e, t) => { calls.push(e); return store.revokeEmail(e, t); } };
    const r = await signOutAllMembers({ emails: ["a@example.com", "B@example.com", "b@example.com", "c@example.com", OWNER_EMAIL, "bad"], store: spy, now: now + 5 });
    assert.deepEqual(calls, ["a@example.com", "b@example.com", "c@example.com"]);
    assert.equal(r.members, 3);
    assert.equal(r.membersSignedOut, 2);
    assert.equal(r.sessionsRevoked, 3);
    assert.equal(store.rows.find((x) => x.memberEmail === OWNER_EMAIL).revokedAt, null);
});

await it("the usage tracker row is a valid owner_signout activity event", () => {
    const row = ownerSignOutActivity({ mode: "single", target: "member@example.com", sessionsRevoked: 2, members: 1, ownerEmail: OWNER_EMAIL, now });
    assert.equal(row.event, "owner_signout");
    assert.equal(row.mode, "single");
    assert.equal(row.target, "member@example.com");
    assert.equal(row.memberEmail, OWNER_EMAIL);
    assert.equal(row.verified, true);
    const bulk = ownerSignOutActivity({ mode: "bulk", sessionsRevoked: 9, members: 70, ownerEmail: OWNER_EMAIL, now });
    assert.equal(bulk.target, undefined);
    assert.equal(validateActivityEvent({ eventId: crypto.randomUUID(), deviceId: crypto.randomUUID(), event: "owner_signout", mode: "nope", sessionsRevoked: 0, members: 0 }).error, "Invalid sign-out mode.");
});

await it("with checkRevoked, a signed-out member's live access cookie stops working and the reply asks for sign-in", async () => {
    clearRevokedCache();
    const store = createMemorySessionStore();
    const s = await issueLoginSession("member@example.com", store, env, now);
    const cookieHeader = `rh_access=${s.accessToken}; rh_refresh=${s.refreshToken}`;
    const before = await ensureAccess({ cookieHeader, store, env, now: now + 1000, entitled: async () => true, checkRevoked: true });
    assert.equal(before.ok, true);
    await signOutMember({ email: "member@example.com", store, now: now + 2000 });
    // Without the check the 30-minute access cookie would keep working.
    const legacy = await ensureAccess({ cookieHeader, store, env, now: now + 3000, entitled: async () => true });
    assert.equal(legacy.ok, true);
    // With the check (after the per-instance cache window) it is refused.
    const after = await ensureAccess({ cookieHeader, store, env, now: now + 1000 + REVOKED_CHECK_MS, entitled: async () => true, checkRevoked: true });
    assert.deepEqual(after, { ok: false, reason: "revoked" });
    assert.deepEqual(sessionBody({ migration: true, ensured: after }).body, { migration: true, reauth: true, ok: false });
    clearRevokedCache();
    const fresh = await ensureAccess({ cookieHeader, store, env, now: now + 3000, entitled: async () => true, checkRevoked: true });
    assert.equal(fresh.ok, false);
});

if (process.exitCode) console.error("owner sign-out tests failed"); else console.log(`\n${passed} passed`);
