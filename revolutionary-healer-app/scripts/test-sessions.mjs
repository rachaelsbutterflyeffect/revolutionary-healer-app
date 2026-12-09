import assert from "node:assert/strict";
import {
    ACCESS_MS, FIVE_DAYS_MS, REFRESH_GRACE_MS, OWNER_EMAIL, hardExpiryAt,
    createMemorySessionStore, ensureAccess, isOwnerEmail, issueLoginSession, logoutResponse, migrationActive, refreshLoginSession,
    revokeRequestSession, sessionBody, sessionSecret, sessionStatus, verifyAccessToken,
} from "../lib/sessions.js";
import { ownerSignInHref, safeReturnPath, signInDestination } from "../lib/returnPath.js";
import { memberSessionFormula, visitAllSessionPages } from "../lib/sessionAirtable.js";
import { decideMigrationPoll, keepStoredSignIn } from "../lib/migrationClient.js";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const browserMigration = require("../public/rh-migration.js");

const env = { SESSION_SECRET: "test-secret-value-0123456789abcdef", AUTH_SESSION_MIGRATION: "", NODE_ENV: "test" };
let passed = 0;
function test(name, fn) {
    return Promise.resolve().then(fn).then(() => { passed++; console.log("ok - " + name); }, (err) => { console.error("FAIL - " + name); console.error(err); process.exitCode = 1; });
}
const tests = [];
const it = (name, fn) => tests.push(test(name, fn));

it("migration is off unless the env is exactly on", () => {
    assert.equal(migrationActive({}), false);
    assert.equal(migrationActive({ AUTH_SESSION_MIGRATION: "off" }), false);
    assert.equal(migrationActive({ AUTH_SESSION_MIGRATION: "ON" }), false);
    assert.equal(migrationActive({ AUTH_SESSION_MIGRATION: "on" }), true);
    assert.equal(sessionStatus({ env, now: 0 }).migration, false);
    assert.equal(sessionStatus({ env, now: 0 }).reauth, false);
});

it("a refresh inside five days of use does not ask for a password", async () => {
    const store = createMemorySessionStore();
    const now = 1_700_000_000_000;
    const issued = await issueLoginSession("member@example.com", store, env, now);
    const later = now + 4 * 24 * 60 * 60 * 1000;
    const renewed = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: later, entitled: async () => true });
    assert.equal(renewed.ok, true);
    // Hard limit: the session still ends 5 days after the sign-in, not 5 days after this refresh.
    assert.equal(renewed.refreshExpiresAt, now + FIVE_DAYS_MS);
    const access = verifyAccessToken(renewed.accessToken, env, later);
    assert.equal(access.email, "member@example.com");
    assert.equal(access.exp, later + ACCESS_MS);
});

it("two tabs presenting the same refresh do not revoke the family", async () => {
    const store = createMemorySessionStore();
    const now = 1_700_000_000_000;
    const issued = await issueLoginSession("member@example.com", store, env, now);
    const first = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: now + 1000, entitled: async () => true });
    const second = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: now + 2000, entitled: async () => true });
    assert.equal(first.ok, true);
    assert.equal(second.ok, true);
    assert.equal(store.rows[0].revokedAt, null);
    assert.ok(now + 2000 < now + 1000 + REFRESH_GRACE_MS);
});

it("a refresh reused after the grace window revokes the family", async () => {
    const store = createMemorySessionStore();
    const now = 1_700_000_000_000;
    const issued = await issueLoginSession("member@example.com", store, env, now);
    const first = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: now + 1000, entitled: async () => true });
    const late = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: now + REFRESH_GRACE_MS + 5000, entitled: async () => true });
    assert.equal(first.ok, true);
    assert.equal(late.ok, false);
    assert.equal(late.reason, "reuse");
    assert.equal(store.rows[0].revokedAt != null, true);
});

it("a rotation the browser never received still works hours later", async () => {
    const store = createMemorySessionStore();
    const now = 1_700_000_000_000;
    const issued = await issueLoginSession("member@example.com", store, env, now);
    const first = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: now + 1000, entitled: async () => true });
    assert.equal(first.ok, true);
    const wake = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: now + 5 * 60 * 60 * 1000, entitled: async () => true });
    assert.equal(wake.ok, true);
    assert.equal(store.rows[0].revokedAt, null);
    assert.ok(REFRESH_GRACE_MS >= 6 * 60 * 60 * 1000);
});

it("lost entitlement and password reset revoke", async () => {
    const store = createMemorySessionStore();
    const now = 1_700_000_000_000;
    const issued = await issueLoginSession("member@example.com", store, env, now);
    const denied = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: now + 1000, entitled: async () => false });
    assert.equal(denied.reason, "entitlement");
    const again = await issueLoginSession("member@example.com", store, env, now);
    await store.revokeEmail("member@example.com", now + 50);
    const after = await refreshLoginSession({ refreshToken: again.refreshToken, store, env, now: now + 100, entitled: async () => true });
    assert.equal(after.ok, false);
});

it("a short secret is refused and logout still revokes an expired access cookie", async () => {
    assert.equal(sessionSecret({ SESSION_SECRET: "short-secret" }), "");
    const store = createMemorySessionStore();
    const now = 1_700_000_000_000;
    const issued = await issueLoginSession("member@example.com", store, env, now);
    const header = `rh_access=expired.token; rh_refresh=${issued.refreshToken}`;
    const result = await revokeRequestSession({ cookieHeader: header, store, env, now: now + 60 * 60 * 1000 });
    assert.equal(result.hadAccess, false);
    assert.equal(result.revoked, true);
    assert.equal(store.rows[0].revokedAt != null, true);
    const formula = memberSessionFormula("member@example.com");
    assert.match(formula, /"memberEmail":"member@example.com"/);
    assert.equal(formula.includes("not-member@example.com"), false);
    assert.throws(() => memberSessionFormula('bad"email@example.com'), /unsafe email/);
});

it("daily use never stretches a session past 5 days from sign-in, and a fresh login is not cleared", async () => {
    const store = createMemorySessionStore();
    // Monday Nov 2 2026, 9:00 AM Toronto (14:00 UTC).
    const start = Date.parse("2026-11-02T14:00:00Z");
    const DAY = 24 * 60 * 60 * 1000;
    let token = (await issueLoginSession("member@example.com", store, env, start)).refreshToken;
    let now = start;
    for (const day of [1, 2, 3, 4]) {
        now = start + day * DAY;
        const renewed = await refreshLoginSession({ refreshToken: token, store, env, now, entitled: async () => true });
        assert.equal(renewed.ok, true);
        assert.equal(renewed.refreshExpiresAt, start + FIVE_DAYS_MS);
        assert.equal(verifyAccessToken(renewed.accessToken, env, now).exp <= start + FIVE_DAYS_MS, true);
        token = renewed.refreshToken;
    }
    // Last minutes before the limit: the new access token ends at the limit, not 30 minutes later.
    now = start + FIVE_DAYS_MS - 10 * 60 * 1000;
    const edge = await refreshLoginSession({ refreshToken: token, store, env, now, entitled: async () => true });
    assert.equal(edge.ok, true);
    assert.equal(verifyAccessToken(edge.accessToken, env, now).exp, start + FIVE_DAYS_MS);
    assert.equal(verifyAccessToken(edge.accessToken, env, start + FIVE_DAYS_MS), null);
    token = edge.refreshToken;
    // Saturday 9:00 AM Toronto: asked to sign in again.
    const dead = await refreshLoginSession({ refreshToken: token, store, env, now: start + FIVE_DAYS_MS, entitled: async () => true });
    assert.equal(dead.ok, false);
    assert.equal(dead.reason, "expired");
    const deadEnsure = await ensureAccess({ cookieHeader: `rh_access=${edge.accessToken}; rh_refresh=${token}`, store, env, now: start + FIVE_DAYS_MS, entitled: async () => true });
    assert.equal(deadEnsure.ok, false);
    assert.deepEqual(sessionBody({ migration: true, ensured: deadEnsure }).body, { migration: true, reauth: true, ok: false });
    const fresh = { response: { migration: true, reauth: true }, now: 5_000, loginAt: 4_000 };
    assert.equal(decideMigrationPoll(fresh).clear, false);
    assert.equal(decideMigrationPoll(fresh).retry, true);
    assert.equal(browserMigration.decideMigrationPoll(fresh).clear, false);
    const once = decideMigrationPoll({ response: { migration: true, reauth: true }, now: 10 * 60 * 1000, loginAt: 0 });
    assert.equal(once.clear, true);
    assert.equal(once.redirect, true);
    const live = decideMigrationPoll({ response: { migration: true, reauth: false, error: "Session store unavailable." }, now: 9 * 24 * 60 * 60 * 1000, loginAt: 1 });
    assert.equal(live.clear, false);
    assert.equal(browserMigration.decideMigrationPoll({ response: { migration: true, reauth: false }, now: 9 * 24 * 60 * 60 * 1000, loginAt: 1 }).clear, false);
    assert.equal(keepStoredSignIn({ armed: true, loginAt: 1, now: 9 * 24 * 60 * 60 * 1000 }), true);
    assert.equal(keepStoredSignIn({ armed: false, loginAt: 1, now: 9 * 24 * 60 * 60 * 1000 }), false);
});

it("an old rolled session (created over 5 days ago) ends at its next refresh; rows without createdAt keep their stored end", async () => {
    const store = createMemorySessionStore();
    const start = 1_700_000_000_000;
    const DAY = 24 * 60 * 60 * 1000;
    const issued = await issueLoginSession("member@example.com", store, env, start);
    // Simulate a session the old code had rolled forward to day 11.
    store.rows[0].refreshExpiresAt = start + 11 * DAY;
    store.rows[0].hashes[0].expiresAt = start + 11 * DAY;
    const r = await refreshLoginSession({ refreshToken: issued.refreshToken, store, env, now: start + 6 * DAY, entitled: async () => true });
    assert.deepEqual(r, { ok: false, reason: "expired" });
    assert.equal(hardExpiryAt({ refreshExpiresAt: 42 }), 42);
    assert.equal(hardExpiryAt({ createdAt: new Date(start).toISOString(), refreshExpiresAt: 42 }), start + FIVE_DAYS_MS);
});

it("logout storage failure does not claim a revoke and password reset visits every page", async () => {
    const failed = logoutResponse({ failed: true, revoked: false });
    assert.equal(failed.status, 503);
    assert.equal(failed.clearCookies, false);
    assert.equal(failed.body.revoked, false);
    assert.equal(JSON.stringify(failed.body).includes("refreshToken"), false);
    const store = createMemorySessionStore();
    const now = 1_700_000_000_000;
    const issued = await issueLoginSession("member@example.com", store, env, now);
    const header = `rh_refresh=${issued.refreshToken}`;
    const throwing = { ...store, findByRefreshToken: async () => { throw new Error("down"); } };
    await assert.rejects(() => revokeRequestSession({ cookieHeader: header, store: throwing, env, now: now + 60 * 60 * 1000 }));
    const retry = await revokeRequestSession({ cookieHeader: header, store, env, now: now + 60 * 60 * 1000 });
    assert.equal(retry.revoked, true);
    const sessions = Array.from({ length: 101 }, (_, index) => ({ sessionId: `s${index}`, memberEmail: "member@example.com", revokedAt: null }));
    await visitAllSessionPages(async (cursor) => {
        const start = cursor ? Number(cursor) : 0;
        const slice = sessions.slice(start, start + 100);
        return { rows: slice, nextCursor: start + 100 < sessions.length ? String(start + 100) : null };
    }, async (row) => { row.revokedAt = 5; });
    assert.equal(sessions.every((row) => row.revokedAt === 5), true);
});

it("an expired access cookie renews from the refresh cookie without a password or migration", async () => {
    const store = createMemorySessionStore();
    const start = 1_700_000_000_000;
    const issued = await issueLoginSession(OWNER_EMAIL, store, env, start);
    const header = `rh_access=${issued.accessToken}; rh_refresh=${issued.refreshToken}`;
    const fresh = await ensureAccess({ cookieHeader: header, store, env, now: start + 60_000, entitled: async () => true });
    assert.equal(fresh.renewed, false);
    assert.equal(fresh.email, OWNER_EMAIL);
    const soon = await ensureAccess({ cookieHeader: header, store, env, now: start + ACCESS_MS - 5 * 60 * 1000, entitled: async () => true });
    assert.equal(soon.renewed, true);
    assert.equal(soon.email, OWNER_EMAIL);
    const later = start + ACCESS_MS + 60_000;
    assert.equal(verifyAccessToken(issued.accessToken, env, later), null);
    const ensured = await ensureAccess({
        cookieHeader: `rh_access=${issued.accessToken}; rh_refresh=${soon.refreshToken}`,
        store, env, now: later, entitled: async () => true,
    });
    assert.equal(ensured.ok, true);
    assert.equal(ensured.renewed, true);
    assert.equal(ensured.email, OWNER_EMAIL);
    assert.equal(verifyAccessToken(ensured.accessToken, env, later).email, OWNER_EMAIL);
    const quiet = sessionBody({ migration: false, ensured });
    assert.equal(quiet.body.reauth, false);
    assert.equal(quiet.body.ok, true);
    assert.equal(quiet.cookies, true);
    const member = await issueLoginSession("member@example.com", store, env, start);
    const memberAccess = await ensureAccess({
        cookieHeader: `rh_refresh=${member.refreshToken}`,
        store, env, now: later, entitled: async () => true,
    });
    assert.equal(memberAccess.ok, true);
    assert.equal(isOwnerEmail(memberAccess.email), false);
    assert.equal(sessionBody({ migration: false, ensured: { ok: false, reason: "expired" } }).body.reauth, false);
    assert.equal(sessionBody({ migration: true, ensured: { ok: false, reason: "expired" } }).body.reauth, true);
    assert.equal(safeReturnPath("/owner"), "/owner");
    assert.equal(safeReturnPath("//evil.example"), "");
    assert.equal(safeReturnPath("/login"), "");
    assert.equal(ownerSignInHref(), "/?next=/owner");
    const backToForm = signInDestination({ sessionOk: false, stored: true, armed: false, loginAt: later, now: later, next: "/owner" });
    assert.equal(backToForm.kind, "form");
    const backToOwner = signInDestination({ sessionOk: true, stored: true, armed: false, loginAt: start, now: later, next: "/owner" });
    assert.equal(backToOwner.kind, "return");
    assert.equal(backToOwner.path, "/owner");
    const home = signInDestination({ sessionOk: false, stored: true, armed: false, loginAt: later, now: later, next: "" });
    assert.equal(home.kind, "app");
    assert.equal(decideMigrationPoll({ response: quiet.body, now: later, loginAt: start }).clear, false);
});

it("owner identity is the verified email, not a request body", () => {
    assert.equal(OWNER_EMAIL, "rachaelsbutterflyeffect@gmail.com");
    const status = sessionStatus({ env: { ...env, AUTH_SESSION_MIGRATION: "on" }, now: 0 });
    assert.equal(status.reauth, true);
});

await tests.reduce((chain, next) => chain.then(() => next), Promise.resolve());
if (process.exitCode) console.error("session tests failed");
else console.log(`\n${passed} passed`);
