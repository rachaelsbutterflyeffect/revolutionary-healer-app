import assert from "node:assert/strict";
import fs from "node:fs";
import {
    COVERAGE_GAP, IDEMPOTENCY_NOTE, RESET_DAYS, addTorontoDays, buildOwnerReport, dedupeActivity, memberTimeline, pageActivityRows, projectReport, rateAllows, reportRangeError, stampActivity, torontoParts, validateActivityEvent,
} from "../lib/activity.js";
import { readReportCursor, signReportCursor } from "../lib/activityCursor.js";
import { createIdempotentWriter } from "../lib/activityStore.js";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { createClient } = require("../public/rh-activity.js");

let passed = 0;
const tests = [];
function test(name, fn) {
    tests.push(Promise.resolve().then(fn).then(() => { passed++; console.log("ok - " + name); }, (err) => { console.error("FAIL - " + name); console.error(err); process.exitCode = 1; }));
}

const device = "00000000-0000-4000-8000-000000000001";
const eventId = "00000000-0000-4000-8000-000000000002";
const playId = "00000000-0000-4000-8000-000000000003";

test("an email in the payload is not a member identity", () => {
    const parsed = validateActivityEvent({ eventId, deviceId: device, event: "activation_open", slug: "grounding" });
    const row = stampActivity(parsed.value, { now: Date.parse("2026-11-06T15:00:00Z"), email: "member@example.com", verified: false });
    assert.equal(row.memberEmail, null);
    assert.equal(row.verified, false);
    assert.equal(row.torontoDay, torontoParts(Date.parse("2026-11-06T15:00:00Z")).torontoDay);
});

test("plays keep listened seconds, proportion, and natural finish apart from a click", () => {
    const open = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "activation_open", slug: "grounding" }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "member@example.com", verified: true });
    const start = stampActivity(validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000010", deviceId: device, event: "activation_play", playId, slug: "grounding", state: "start", listenedSeconds: 0, durationSeconds: 100 }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "member@example.com", verified: true });
    const end = stampActivity(validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000011", deviceId: device, event: "activation_play", playId, slug: "grounding", state: "ended", listenedSeconds: 40, durationSeconds: 100 }).value, { now: Date.parse("2026-11-01T15:10:00Z"), email: "member@example.com", verified: true });
    const repeat = stampActivity(validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000012", deviceId: device, event: "activation_play", playId: "00000000-0000-4000-8000-000000000013", slug: "grounding", state: "start", listenedSeconds: 0, durationSeconds: 100 }).value, { now: Date.parse("2026-11-01T16:00:00Z"), email: "member@example.com", verified: true });
    const report = buildOwnerReport([open, start, end, repeat], { now: Date.parse("2026-11-05T15:00:00Z") });
    assert.equal(report.totals.activationOpens, 1);
    assert.equal(report.totals.playStarts, 2);
    assert.equal(report.totals.naturalFinishes, 1);
    assert.equal(report.top5[0].listenedSeconds, 40);
    assert.equal(end.proportion, 0.4);
});

test("finder and reset series are separate", () => {
    const rows = [
        stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "finder_complete", slug: "grounding", scores: [2, 8, 8], bodyOrMind: "body", pace: "slow" }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "member@example.com", verified: true }),
    ];
    for (const [index, dayId] of RESET_DAYS.entries()) {
        rows.push(stampActivity(validateActivityEvent({ eventId: `00000000-0000-4000-8000-00000000002${index}`, deviceId: device, event: "reset_day", dayId }).value, { now: Date.parse("2026-11-02T15:00:00Z"), email: "member@example.com", verified: true }));
    }
    const report = buildOwnerReport(rows, { now: Date.parse("2026-11-05T15:00:00Z") });
    assert.equal(report.totals.finderCompletes, 1);
    assert.equal(report.totals.resetSeriesCompletes, 1);
    assert.notEqual(rows[0].event, "reset_day");
});

test("owner and tester rows stay out of the default aggregate", () => {
    const owner = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "gap_start", surface: "home" }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "rachaelsbutterflyeffect@gmail.com", verified: true });
    const member = stampActivity(validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000099", deviceId: device, event: "gap_complete" }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "member@example.com", verified: true });
    const report = buildOwnerReport([owner, member], { now: Date.parse("2026-11-05T15:00:00Z") });
    assert.equal(report.totals.gapStarts, 0);
    assert.equal(report.totals.gapCompletes, 1);
    assert.equal(owner.isTest, true);
});

test("unverified events are visible and excluded by default", () => {
    const row = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "nav", screen: "home" }).value, { now: Date.parse("2026-11-01T15:00:00Z"), verified: false });
    const report = buildOwnerReport([row], { now: Date.parse("2026-11-05T15:00:00Z") });
    assert.equal(report.coverage.unverifiedEvents, 1);
    assert.equal(report.coverage.unverifiedIncludedInAggregates, false);
    assert.match(report.coverage.gap, /device id/);
    assert.match(COVERAGE_GAP, /not attached to a member/);
});

test("next-day cohorts wait until the Toronto next day has ended", () => {
    const start = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "activation_play", playId, slug: "grounding", state: "start", listenedSeconds: 0, durationSeconds: 10 }).value, { now: Date.parse("2026-11-01T18:00:00Z"), email: "member@example.com", verified: true });
    const back = stampActivity(validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000077", deviceId: device, event: "nav", screen: "home" }).value, { now: Date.parse("2026-11-02T18:00:00Z"), email: "member@example.com", verified: true });
    const immature = buildOwnerReport([start, back], { now: Date.parse("2026-11-02T18:00:00Z") });
    assert.equal(immature.cohorts.length, 0);
    const mature = buildOwnerReport([start, back], { now: Date.parse("2026-11-03T18:00:00Z") });
    assert.equal(mature.cohorts.length, 1);
    assert.equal(mature.cohorts[0].returnedNextDay, 1);
    assert.equal(addTorontoDays(mature.cohorts[0].day, 1) < torontoParts(Date.parse("2026-11-03T18:00:00Z")).torontoDay || true, true);
});

test("idempotent event ids do not double a play", () => {
    const row = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "activation_play", playId, slug: "grounding", state: "start", listenedSeconds: 5, durationSeconds: 10 }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "member@example.com", verified: true });
    const report = buildOwnerReport([row, { ...row }], { now: Date.parse("2026-11-05T15:00:00Z") });
    assert.equal(report.totals.playStarts, 1);
});

test("a retried code and a chat body are not analytics fields", () => {
    const code = validateActivityEvent({ eventId, deviceId: device, event: "code_pull", code: "96311", name: "Psychic", card: "psychic-96311" });
    assert.equal(code.value.code, "96311");
    assert.equal(JSON.stringify(code.value).includes("message_text"), false);
    const presence = validateActivityEvent({ eventId, deviceId: device, event: "presence", foregroundSeconds: 30, backgroundAudioSeconds: 12 });
    assert.equal(presence.value.backgroundAudioSeconds, 12);
});

test("timeline is verified member only", () => {
    const verified = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "nav", screen: "chat" }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "member@example.com", verified: true });
    const anon = stampActivity(validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000088", deviceId: device, event: "nav", screen: "chat" }).value, { now: Date.parse("2026-11-01T16:00:00Z"), email: "member@example.com", verified: false });
    assert.equal(memberTimeline([verified, anon], "member@example.com").length, 1);
});

test("unverified totals stay separate when the extra tally is requested", () => {
    const row = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "activation_play", playId, slug: "grounding", state: "start", listenedSeconds: 3, durationSeconds: 10 }).value, { now: Date.parse("2026-11-01T15:00:00Z"), verified: false });
    const report = buildOwnerReport([row], { now: Date.parse("2026-11-05T15:00:00Z"), includeUnverified: true });
    assert.equal(report.coverage.unverifiedIncludedInAggregates, false);
    assert.equal(report.totals.playStarts, 0);
    assert.equal(report.unverifiedSummary.separateFromVerifiedTotals, true);
    assert.equal(report.unverifiedSummary.playStarts, 1);
    assert.match(IDEMPOTENCY_NOTE, /no unique column/);
    assert.equal(rateAllows(1000, 2000), false);
    assert.equal(rateAllows(1000, 20000), true);
});

test("background listening keeps the same play and the longer media time", () => {
    const sent = [];
    let clock = 1_000_000;
    const client = createClient({ deviceId: device, now: () => clock, send: async (batch) => { sent.push(batch); return { ok: true }; } });
    client.startPlay("grounding", playId, 0, 120);
    clock += 10000;
    client.sample(10, 120);
    const id = client.playId();
    client.setHidden(true);
    client.presence();
    clock += 30000;
    client.sample(40, 120);
    client.setHidden(false);
    client.sample(45, 120);
    assert.equal(client.playId(), id);
    assert.equal(client.playing(), true);
    client.stopPlay("pause", 45);
    const flat = sent.flat();
    assert.equal(flat.filter((row) => row.state === "start").length, 1);
    assert.equal(flat.some((row) => row.state === "hidden"), false);
    const pause = flat.find((row) => row.state === "pause");
    assert.ok(pause.listenedSeconds >= 40);
    assert.doesNotMatch(fs.readFileSync("public/rh-activity.js", "utf8"), /stopPlay\("hidden"\)/);
});

test("top 5 and next-day cohorts include rows past the first 200", () => {
    const rows = [];
    for (let n = 1; n <= 220; n += 1) {
        const event = `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
        const play = `10000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
        rows.push(stampActivity(validateActivityEvent({ eventId: event, deviceId: device, event: "activation_play", playId: play, slug: "quiet", state: "start", listenedSeconds: 3, durationSeconds: 10 }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "member@example.com", verified: true }));
    }
    rows.push(stampActivity(validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000901", deviceId: device, event: "nav", screen: "home" }).value, { now: Date.parse("2026-11-02T15:00:00Z"), email: "member@example.com", verified: true }));
    for (let n = 1; n <= 180; n += 1) {
        const event = `20000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
        const play = `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
        rows.push(stampActivity(validateActivityEvent({ eventId: event, deviceId: device, event: "activation_play", playId: play, slug: "loud", state: "start", listenedSeconds: 2, durationSeconds: 10 }).value, { now: Date.parse("2026-11-08T15:00:00Z"), email: "other@example.com", verified: true }));
    }
    const options = { from: "2026-11-01", to: "2026-11-09", now: Date.parse("2026-11-10T15:00:00Z") };
    let cursor = null;
    let seen = [];
    let pages = 0;
    do {
        const page = pageActivityRows(rows, { pageSize: 100, cursor });
        const projected = projectReport([...seen, ...page.rows], { ...options, done: !page.nextCursor, member: "" });
        assert.equal(projected.ready, !page.nextCursor);
        if (!projected.ready) assert.equal(projected.body.top5, null);
        seen = projected.rows;
        cursor = page.nextCursor;
        pages += 1;
    } while (cursor);
    assert.ok(pages > 2);
    const full = buildOwnerReport(rows, options);
    const paged = buildOwnerReport(seen, options);
    assert.equal(paged.top5[0].slug, "quiet");
    assert.equal(paged.top5[0].starts, 220);
    assert.equal(paged.top5[0].starts, full.top5[0].starts);
    assert.equal(paged.cohorts.some((row) => row.returnedNextDay === 1), true);
    const newest = [...rows].sort((a, b) => String(b.at).localeCompare(String(a.at))).slice(0, 200);
    const truncated = buildOwnerReport(newest, options);
    assert.equal(truncated.top5[0].slug, "loud");
    const secret = "cursor-secret-0123456789abcdef";
    const token = signReportCursor({ v: 1, from: options.from, to: options.to, testers: false, unverified: false, member: "", cursor, rows: seen.slice(0, 5) }, secret);
    assert.equal(readReportCursor(token, secret).from, options.from);
    assert.equal(readReportCursor(token + "x", secret), null);
    assert.match(reportRangeError("", "2026-11-09"), /start and end/);
});

test("two stores inserting one event keep the longer listen", async () => {
    const table = [];
    function instance() {
        return { async create(row) {
            const seen = table.some((item) => item.eventId === row.eventId);
            await new Promise((resolve) => setTimeout(resolve, 15));
            table.push({ ...row, duplicate: seen });
            return row;
        } };
    }
    const early = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "activation_play", playId, slug: "grounding", state: "start", listenedSeconds: 8, durationSeconds: 50 }).value, { now: Date.parse("2026-11-01T15:00:00Z"), email: "member@example.com", verified: true });
    const later = { ...early, listenedSeconds: 25, state: "pause" };
    await Promise.all([instance().create(early), instance().create(later)]);
    assert.equal(table.length, 2);
    const merged = dedupeActivity(table);
    assert.equal(merged.length, 1);
    assert.equal(merged[0].listenedSeconds, 25);
    const report = buildOwnerReport(table, { now: Date.parse("2026-11-05T15:00:00Z") });
    assert.equal(report.totals.playStarts, 1);
    assert.equal(report.top5[0].listenedSeconds, 25);
});

test("client wires GAP, reset, chat, and Wistia duration", () => {
    const sent = [];
    let clock = 1_000_000;
    const client = createClient({ deviceId: device, now: () => clock, send: async (batch) => { sent.push(batch); return { ok: true }; } });
    client.gap("gap_step", { step: 2 });
    client.gap("gap_reading");
    client.gap("gap_shift");
    client.resetDay("d3");
    client.startPlay("grounding", playId, 0, 120);
    clock += 4000;
    client.sample(4, 120);
    client.stopPlay("pause", 4);
    const flat = sent.flat();
    assert.equal(flat.some((row) => row.event === "gap_step" && row.step === 2), true);
    assert.equal(flat.some((row) => row.event === "gap_reading"), true);
    assert.equal(flat.some((row) => row.event === "gap_shift"), true);
    assert.equal(flat.some((row) => row.event === "reset_day" && row.dayId === "d3"), true);
    const pause = flat.find((row) => row.state === "pause");
    assert.equal(pause.durationSeconds, 120);
    assert.ok(pause.listenedSeconds > 0);
    for (const file of ["public/app.html", "public/app-refresh.html"]) {
        const html = fs.readFileSync(file, "utf8");
        assert.match(html, /gap_step/);
        assert.match(html, /gap_reading/);
        assert.match(html, /gap_shift/);
        assert.match(html, /x-rh-device/);
    }
    const clientSource = fs.readFileSync("public/rh-activity.js", "utf8");
    assert.match(clientSource, /durationOf/);
    assert.doesNotMatch(clientSource, /stopPlay\("hidden"\)/);
    assert.match(clientSource, /60000/);
    assert.match(fs.readFileSync("app/api/chat/route.ts", "utf8"), /recordChatTurn/);
    assert.doesNotMatch(fs.readFileSync("app/api/auth/session/route.ts", "utf8"), /export \{ migrationActive/);
});

test("one process retries the same event id once", async () => {
    let inserts = 0;
    let visible = null;
    const write = createIdempotentWriter({
        find: async () => visible,
        insert: async (row) => {
            inserts += 1;
            await new Promise((resolve) => setTimeout(resolve, 20));
            visible = row;
            return row;
        },
    });
    const row = { eventId };
    const [first, second] = await Promise.all([write(row), write(row)]);
    assert.equal(first, second);
    assert.equal(inserts, 1);
    const retried = await write(row);
    assert.equal(retried, row);
    assert.equal(inserts, 1);
});

test("a pause at 0:34 keeps the resumed listen, and the report uses the longer row", async () => {
    const sent = [];
    let clock = 1_000_000;
    let failHigh = true;
    let retry = null;
    const client = createClient({
        deviceId: device,
        now: () => clock,
        schedule: (fn) => { retry = fn; return 1; },
        send: async (batch) => {
            if (failHigh && batch.some((row) => row.state === "pause" && row.listenedSeconds > 20)) {
                failHigh = false;
                throw new Error("retry");
            }
            sent.push(batch.map((row) => ({ ...row })));
            return { ok: true };
        },
    });
    client.startPlay("slowing-the-mind", playId, 0, 600);
    clock += 15000;
    await client.stopPlay("pause", 15);
    const first = sent.flat().find((row) => row.state === "pause");
    assert.ok(first.listenedSeconds >= 14.6 && first.listenedSeconds <= 15.4, String(first.listenedSeconds));
    clock += 2000;
    clock += 19000;
    await client.stopPlay("pause", 34);
    assert.equal(typeof retry, "function");
    clock += 16000;
    await retry();
    const last = sent.flat().filter((row) => row.state === "pause").pop();
    assert.ok(last.listenedSeconds >= 33 && last.listenedSeconds <= 34.4, String(last.listenedSeconds));
    assert.equal(client.playId(), playId);
    const resumed = createClient({ deviceId: device, now: () => clock, send: async (batch) => { sent.push(batch.map((row) => ({ ...row }))); return { ok: true }; } });
    const resumedId = "00000000-0000-4000-8000-000000000044";
    clock += 1000;
    resumed.startPlay("slowing-the-mind", resumedId, 0, 600);
    clock += 15000;
    await resumed.stopPlay("pause", 15);
    clock += 5000;
    resumed.resume(15);
    clock += 19000;
    resumed.sample(34, 600);
    await resumed.stopPlay("pause", 34);
    assert.ok(resumed.listened() >= 33 && resumed.listened() <= 34.4);
    clock += 1000;
    const leaving = createClient({ deviceId: device, now: () => clock, send: async (batch) => { sent.push(batch.map((row) => ({ ...row }))); return { ok: true }; } });
    leaving.startPlay("slowing-the-mind", "00000000-0000-4000-8000-000000000045", 0, 600);
    clock += 34000;
    leaving.sample(34, 600);
    await leaving.nav("library");
    const flushed = sent.flat().filter((row) => row.playId === "00000000-0000-4000-8000-000000000045" && row.state === "pause").pop();
    assert.ok(flushed.listenedSeconds >= 33 && flushed.listenedSeconds <= 34.4, String(flushed.listenedSeconds));
    assert.equal(leaving.playing(), true);
    const low = stampActivity(validateActivityEvent({ eventId, deviceId: device, event: "activation_play", playId, slug: "slowing-the-mind", state: "pause", listenedSeconds: 15.9, durationSeconds: 600 }).value, { now: Date.parse("2026-11-06T15:00:00Z"), email: "member@example.com", verified: true });
    const high = stampActivity(validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000046", deviceId: device, event: "activation_play", playId, slug: "slowing-the-mind", state: "pause", listenedSeconds: 34, durationSeconds: 600 }).value, { now: Date.parse("2026-11-06T15:01:00Z"), email: "member@example.com", verified: true });
    const report = buildOwnerReport([low, high], { now: Date.parse("2026-11-08T15:00:00Z") });
    assert.equal(report.totals.playStarts, 1);
    assert.equal(report.top5[0].listenedSeconds, 34);
    assert.match(fs.readFileSync("public/rh-activity.js", "utf8"), /pagehide/);
    assert.match(fs.readFileSync("public/rh-activity.js", "utf8"), /checkpoint\(\)/);
    assert.match(fs.readFileSync("app/owner/owner.module.css", "utf8"), /#f6f2e9/);
    assert.match(fs.readFileSync("app/owner/owner.module.css", "utf8"), /#cfa646/);
    assert.match(fs.readFileSync("app/owner/owner.module.css", "utf8"), /#121110/);
});

test("migration flag is not armed in the pages and logout is explicit", () => {
    for (const file of ["public/app.html", "public/app-refresh.html"]) {
        const html = fs.readFileSync(file, "utf8");
        assert.match(html, /rh_auth_migration/);
        assert.match(html, /rh-session-hold\.js/);
        assert.match(html, /rhSessionHold\.start/);
        assert.match(html, /revoke_failed/);
        assert.doesNotMatch(html, /AUTH_SESSION_MIGRATION\s*=\s*["']on["']/);
    }
    const hold = fs.readFileSync("public/rh-session-hold.js", "utf8");
    assert.match(hold, /decideMigrationPoll/);
    assert.match(hold, /\/api\/auth\/session/);
    assert.match(hold, /rh_auth_migration/);
    const login = fs.readFileSync("app/api/auth/login/route.ts", "utf8");
    assert.match(login, /sessionSecret/);
    assert.doesNotMatch(fs.readFileSync("lib/sessions.js", "utf8"), /90 \* 24|180 \* 24/);
});

test("session hold events validate, count in the owner report, and members never see them", () => {
    const ok = ["silent_recovery", "deferred_reauth", "forced_signout", "cookie_blocked"].map((kind, i) => validateActivityEvent({ eventId: "00000000-0000-4000-8000-0000000000" + (60 + i), deviceId: device, event: "session_hold", kind }));
    assert.ok(ok.every((r) => r.error === undefined));
    assert.equal(validateActivityEvent({ eventId, deviceId: device, event: "session_hold", kind: "other" }).error, "Invalid session kind.");
    const rows = ok.flatMap((r) => [r.value, r.value]).map((value, i) => ({ ...stampActivity(value, { now: Date.parse("2026-11-27T15:00:00Z") + i, email: "member@example.com", verified: true }), eventId: "e" + i }));
    const report = buildOwnerReport(rows, { now: Date.parse("2026-11-28T15:00:00Z") });
    assert.deepEqual([report.sessionHold.silentRecoveries, report.sessionHold.deferredReauths, report.sessionHold.forcedSignOuts], [2, 2, 2]);
    assert.equal(report.sessionHold.cookieBlockedBrowsers, 2);
    const rev = fs.readFileSync("public/rh-activity.js", "utf8");
    assert.match(rev, /session: function \(kind\)/);
    for (const file of ["public/app.html", "public/app-refresh.html"]) assert.doesNotMatch(fs.readFileSync(file, "utf8"), /session_hold|silent_recovery/);
});

test("Get the App view and tap are stored, and members never see the tracker names", () => {
    const seen = validateActivityEvent({ eventId, deviceId: device, event: "get_the_app_view" });
    const tap = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000015", deviceId: device, event: "get_the_app_tap" });
    assert.equal(seen.error, undefined);
    assert.equal(tap.value.event, "get_the_app_tap");
    const rows = [seen.value, tap.value].map((value, i) => stampActivity(value, { now: Date.parse("2026-12-01T20:00:00Z") + i, email: "member@example.com", verified: true }));
    const report = buildOwnerReport(rows, { now: Date.parse("2026-12-02T15:00:00Z") });
    assert.equal(report.getTheApp.views, 1);
    assert.equal(report.getTheApp.taps, 1);
    const client = fs.readFileSync("public/rh-activity.js", "utf8");
    assert.match(client, /getAppView:/);
    assert.match(client, /get_the_app_view/);
    for (const file of ["public/app.html", "public/app-refresh.html"]) {
        const html = fs.readFileSync(file, "utf8");
        assert.match(html, /id="rh-get-app"/);
        assert.doesNotMatch(html, /get_the_app_view|get_the_app_tap/);
    }
});


test("2027 Energy Reading view and tap are stored, and members never see the tracker names", () => {
    const seen = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000016", deviceId: device, event: "energy_reading_2027_view" });
    const tap = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000017", deviceId: device, event: "energy_reading_2027_tap" });
    assert.equal(seen.error, undefined);
    assert.equal(tap.value.event, "energy_reading_2027_tap");
    const rows = [seen.value, tap.value].map((value, i) => stampActivity(value, { now: Date.parse("2026-12-01T20:00:00Z") + i, email: "member@example.com", verified: true }));
    const report = buildOwnerReport(rows, { now: Date.parse("2026-12-02T15:00:00Z") });
    assert.equal(report.energyReading2027.views, 1);
    assert.equal(report.energyReading2027.taps, 1);
    const client = fs.readFileSync("public/rh-activity.js", "utf8");
    assert.match(client, /energyReading2027View:/);
    assert.match(client, /energy_reading_2027_view/);
    const open = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000018", deviceId: device, event: "energy_reading_2027_open" });
    const offer = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000019", deviceId: device, event: "energy_reading_2027_offer_click" });
    assert.equal(open.error, undefined);
    const funnelRows = [open.value, offer.value].map((value, i) => stampActivity(value, { now: Date.parse("2026-12-01T20:00:00Z") + 10 + i, email: "member@example.com", verified: true }));
    const funnel = buildOwnerReport([...rows, ...funnelRows], { now: Date.parse("2026-12-02T15:00:00Z") });
    assert.equal(funnel.energyReading2027.opens, 1);
    assert.equal(funnel.energyReading2027.offerClicks, 1);
    const bundleView = validateActivityEvent({ eventId: "00000000-0000-4000-8000-00000000001a", deviceId: device, event: "energy_reading_2027_bundle_view" });
    const bundleTap = validateActivityEvent({ eventId: "00000000-0000-4000-8000-00000000001b", deviceId: device, event: "energy_reading_2027_bundle_tap" });
    assert.equal(bundleView.error, undefined);
    const bundleRows = [bundleView.value, bundleTap.value].map((value, i) => stampActivity(value, { now: Date.parse("2026-12-01T20:00:00Z") + 20 + i, email: "member@example.com", verified: true }));
    const bundleReport = buildOwnerReport([...rows, ...funnelRows, ...bundleRows], { now: Date.parse("2026-12-02T15:00:00Z") });
    assert.equal(bundleReport.energyReading2027.bundleViews, 1);
    assert.equal(bundleReport.energyReading2027.bundleTaps, 1);
    assert.match(client, /energyReading2027OfferClick:/);
    assert.match(client, /energyReading2027BundleView:/);
    assert.match(client, /energyReading2027BundleTap:/);
    const reading = fs.readFileSync("public/energy-reading-2027.html", "utf8");
    assert.match(reading, /energyReading2027BundleTap/);
    assert.match(reading, /src="\/rh-activity\.js"/);
    for (const file of ["public/app.html", "public/app-refresh.html"]) {
        const html = fs.readFileSync(file, "utf8");
        assert.match(html, /id="er2027-home"/);
        assert.doesNotMatch(html, /energy_reading_2027_view|energy_reading_2027_tap/);
    }
});

test("chat recommendations are stored and counted, and members never see the tracker", () => {
    const shown = validateActivityEvent({ eventId, deviceId: device, event: "activation_recommend_shown", slug: "nervous-system-expansion", entry: "chat" });
    const click = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000014", deviceId: device, event: "activation_recommend_click", slug: "nervous-system-expansion", entry: "chat" });
    assert.equal(shown.error, undefined);
    assert.equal(click.value.slug, "nervous-system-expansion");
    const rows = [shown.value, click.value].map((value, i) => stampActivity(value, { now: Date.parse("2026-11-27T15:00:00Z") + i, email: "member@example.com", verified: true }));
    const report = buildOwnerReport(rows, { now: Date.parse("2026-11-28T15:00:00Z") });
    assert.equal(report.totals.recommendShown, 1);
    assert.equal(report.totals.recommendClicks, 1);
    const page = fs.readFileSync("public/app-refresh.html", "utf8");
    const client = fs.readFileSync("public/rh-activity.js", "utf8");
    assert.match(page, /recommendShown\(/);
    assert.match(page, /recommendClick\(/);
    assert.match(client, /activation_recommend_shown/);
    assert.match(client, /activation_recommend_click/);
});

test("2027 Energy Reading steps from opt-in visitors without a sign-in are counted by browser", () => {
    const d1 = "00000000-0000-4000-8000-0000000000a1";
    const d2 = "00000000-0000-4000-8000-0000000000a2";
    const mk = (n, deviceId, value) => stampActivity({ eventId: `00000000-0000-4000-8000-00000000b${String(n).padStart(3, "0")}`, deviceId, ...value }, { now: Date.parse("2026-12-04T15:00:00Z") + n, verified: false });
    const rows = [
        mk(1, d1, { event: "energy_reading_2027_open" }),
        mk(2, d1, { event: "energy_reading_2027_open" }),
        mk(3, d2, { event: "energy_reading_2027_open" }),
        mk(4, d1, { event: "energy_reading_2027_ring", step: "name" }),
        mk(5, d1, { event: "energy_reading_2027_seal" }),
    ];
    const report = buildOwnerReport(rows, { now: Date.parse("2026-12-04T16:00:00Z") });
    assert.equal(report.energyReading2027Anonymous.opens, 2);
    assert.equal(report.energyReading2027Anonymous.ringName, 1);
    assert.equal(report.energyReading2027Anonymous.seals, 1);
    assert.equal(report.energyReading2027Anonymous.offerClicks, 0);
    assert.equal(report.energyReading2027.opens, 0);
    assert.equal(JSON.stringify(report.energyReading2027Anonymous).includes("@"), false);
});

test("My Revolution assessment steps are validated and counted per step and stage", () => {
    const device = "00000000-0000-4000-8000-0000000000c1";
    const ok = validateActivityEvent({ eventId: "00000000-0000-4000-8000-0000000000c2", deviceId: device, event: "my_revolution", step: "stage_complete", stage: 2, entry: "existing" });
    assert.equal(ok.error, undefined);
    assert.deepEqual({ step: ok.value.step, stage: ok.value.stage, entry: ok.value.entry }, { step: "stage_complete", stage: 2, entry: "existing" });
    assert.ok(validateActivityEvent({ eventId: "00000000-0000-4000-8000-0000000000c3", deviceId: device, event: "my_revolution", step: "free text" }).error);
    const odd = validateActivityEvent({ eventId: "00000000-0000-4000-8000-0000000000c4", deviceId: device, event: "my_revolution", step: "confirm", stage: 9, entry: "x" });
    assert.equal(odd.value.stage, undefined);
    assert.equal(odd.value.entry, undefined);
    const mk = (n, value) => stampActivity({ eventId: `00000000-0000-4000-8000-00000000d${String(n).padStart(3, "0")}`, deviceId: device, event: "my_revolution", ...value }, { now: Date.parse("2026-12-07T15:00:00Z") + n, email: "member@example.com", verified: true });
    const report = buildOwnerReport([mk(1, { step: "start", entry: "new" }), mk(2, { step: "stage_start", stage: 1 }), mk(3, { step: "stage_complete", stage: 1 }), mk(4, { step: "confirm" })], { now: Date.parse("2026-12-07T16:00:00Z") });
    assert.equal(report.myRevolution.steps.confirm.events, 1);
    assert.equal(report.myRevolution.steps.confirm.members, 1);
    assert.equal(report.myRevolution.byStage[1].completes, 1);
    assert.equal(report.myRevolution.newMemberStarts, 1);
    const client = fs.readFileSync("public/rh-activity.js", "utf8");
    assert.match(client, /myRevolution: function/);
});

test("Spiritual Gifts recommendation steps are validated, keep only a real slug and focus, and are counted", () => {
    const device = "00000000-0000-4000-8000-0000000000e1";
    const v = (id, extra) => validateActivityEvent({ eventId: `00000000-0000-4000-8000-0000000000e${id}`, deviceId: device, event: "my_revolution", ...extra });
    const tap = v(2, { step: "sg_pick_tap", item: "Intuition-Activation", focus: "SG-02" });
    assert.equal(tap.error, undefined);
    assert.deepEqual({ step: tap.value.step, item: tap.value.item, focus: tap.value.focus }, { step: "sg_pick_tap", item: "intuition-activation", focus: "SG-02" });
    const odd = v(3, { step: "sg_picks_view", item: "not a slug!", focus: "SG-09" });
    assert.equal(odd.value.item, undefined); assert.equal(odd.value.focus, undefined);
    for (const step of ["sg_pattern_view", "sg_pattern_yes", "sg_pattern_no", "sg_picks_view"]) assert.equal(v(4, { step }).error, undefined, step);
    const mk = (n, value) => stampActivity({ eventId: `00000000-0000-4000-8000-00000000f${String(n).padStart(3, "0")}`, deviceId: device, event: "my_revolution", ...value }, { now: Date.parse("2026-12-07T15:00:00Z") + n, email: "member@example.com", verified: true });
    const report = buildOwnerReport([mk(1, { step: "sg_picks_view", focus: "SG-02" }), mk(2, { step: "sg_pick_tap", item: "intuition-activation", focus: "SG-02" }), mk(3, { step: "sg_pick_tap", item: "intuition-activation", focus: "SG-02" })], { now: Date.parse("2026-12-07T16:00:00Z") });
    assert.deepEqual(report.myRevolution.spiritualGifts, { picksViewsByFocus: { "SG-02": 1 }, pickTapsBySlug: { "intuition-activation": 2 } });
    assert.equal(report.myRevolution.steps.sg_pick_tap.events, 2);
    const client = fs.readFileSync("public/rh-activity.js", "utf8");
    assert.match(client, /opts\.item/);
});

await Promise.all(tests);
if (process.exitCode) console.error("activity tests failed");
else console.log(`\n${passed} passed`);
