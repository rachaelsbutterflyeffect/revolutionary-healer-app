// Future member activity. Identity comes from a server session when one
// exists. A browser email is never accepted as that identity. Device-only
// events stay unverified and are not attached to a member later.

import { isTester, normalizeTesterEmail } from "./testers.js";

export const ACTIVITY_TYPE = "activity";
export const OWNER_EMAIL = "rachaelsbutterflyeffect@gmail.com";
export const BATCH_LIMIT = 8;
// One batch per device per 15 s turned normal use into 429s: the My Revolution
// pages send up to 4 batches in a row, and moving between screens sends again
// within seconds. Allow a short burst instead, counted per device.
export const BATCH_GAP_MS = 15000; // kept for older callers; the burst rule below decides
export const BURST_LIMIT = 6; // batches allowed per device in each window
export const BURST_WINDOW_MS = 60000;

export function rateAllows(lastAt, now) {
    if (!lastAt) return true;
    return now - lastAt >= BATCH_GAP_MS;
}

// recent: ascending batch times (ms) already accepted for this device.
// Returns the times still inside the window, and whether one more batch fits.
export function burstCheck(recent, now) {
    const kept = (recent || []).filter((t) => now - t < BURST_WINDOW_MS);
    return { allowed: kept.length < BURST_LIMIT, recent: kept };
}
export const RESET_DAYS = ["intro", "d1", "d2", "d3", "d4", "d5"];
export const RESET_SLUGS = {
    intro: "rr-intro",
    d1: "slowing-the-mind",
    d2: "lifting-emotional-anxiety",
    d3: "embodiment-activation",
    d4: "power-activation",
    d5: "prosperity-flow-activation",
};

const EVENTS = new Set([
    "activation_open", "activation_play", "activation_recommend_shown", "activation_recommend_click", "finder_complete", "reset_day",
    "gap_start", "gap_step", "gap_complete", "presence", "nav",
    "favorite_add", "favorite_remove", "code_pull", "chat_turn", "gap_reading", "gap_shift",
    "gap_next_tap", "gap_next_listen",
    "chat_card_tap", "activation_finder_start", "activation_finder_complete",
    "layout_tap", "go_deeper_book_tap", "program_finder_tap", "program_finder_offer",
    "lib_new_view", "lib_new_tap",
    "my_gaps_open", "my_codes_open", "session_hold",
    "get_the_app_view", "get_the_app_tap",
    "energy_reading_2027_view", "energy_reading_2027_tap",
    "energy_reading_2027_open", "energy_reading_2027_ground",
    "energy_reading_2027_ring", "energy_reading_2027_part",
    "energy_reading_2027_seal", "energy_reading_2027_offer_click",
    "energy_reading_2027_email_tap", "energy_reading_2027_home_tap",
    "energy_reading_2027_bundle_view", "energy_reading_2027_bundle_tap",
    "owner_signout",
    "shifting_2027_card_tap", "shifting_2027_item_tap",
    "home_holidays_card_tap",
    "my_revolution",
]);
// Usage tracker for the new My Revolution (MY_REVOLUTION_ASSESSMENT, Dec 11 2026). One event, one step name per screen or tap.
// Silent: never changes what members see. Assessment steps come from public rf-myrev.js; the rest from the dashboard,
// daily check-in and Month 1 report (myrev/myrev-live.js). "id" is the tapped control (data-t) or the page; "slug" an activation.
export const MY_REVOLUTION_STEPS = [
    "welcome_view", "consent_yes", "consent_no", "welcome_later", "intro_view",
    "start", "resume", "restart", "exit",
    "insights_view", "insight_confirm", "insight_correct", "insight_ignore",
    "stage_start", "stage_complete", "write_in", "transition",
    "light_reveal", "confidence_view", "reveal_view", "edit", "date_open", "date_change",
    "refine", "confirm", "dashboard_view", "dashboard_refine",
    "entry_view", "entry_tap", "name_saved", "rating_submitted", "page_view", "tap", "activation_open", "checkin_complete",
];
const MY_REVOLUTION_STEP_SET = new Set(MY_REVOLUTION_STEPS);
const MY_REVOLUTION_ENTRIES = new Set(["existing", "new"]);
const MY_REVOLUTION_ID = /^[a-z0-9][a-z0-9-]{0,59}$/;
const SESSION_HOLD_KINDS = new Set(["silent_recovery", "deferred_reauth", "forced_signout", "cookie_blocked"]);
const SHIFTING_2027_SOURCES = new Set(["home-cover", "home-new", "activations-new"]);
const HOME_HOLIDAYS_SOURCES = new Set(["home-new", "activations-new", "library"]);
const SHIFTING_2027_ITEMS = new Set(["d1", "d2", "d3"]);
const OWNER_SIGNOUT_MODES = new Set(["single"]);
const ENERGY_READING_RINGS = new Set(["name", "time", "location"]);
const ENERGY_READING_PARTS = new Set(["personal", "growth", "expansion"]);
const PLAY_STATES = new Set(["start", "pause", "ended", "hidden"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{1,80}$/;

export const COVERAGE_GAP = "People already inside the app on a saved email have no server session. New activity from those browsers is stored under a random device id and shown as unverified. It is not attached to a member, including after a later login. Browsers that do not open the app cannot be counted or signed out from here.";
export const IDEMPOTENCY_NOTE = "Each event id is counted once. The Events table has no unique column, so two servers can insert the same id. Duplicate raw rows can remain. A repeated id keeps the longer listened time and does not add a second play. A unique event_id field is not created here.";
export const REPORT_PAGE_SIZE = 100;
export const REPORT_RANGE_DAYS = 366;
export const REPORT_CURSOR_BYTES = 3_000_000;

export function torontoParts(now) {
    const date = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
    const weekday = new Intl.DateTimeFormat("en-US", { timeZone: "America/Toronto", weekday: "long" }).format(new Date(now));
    return { torontoDay: date, weekday };
}

export function addTorontoDays(day, count) {
    const [year, month, date] = day.split("-").map(Number);
    const utc = new Date(Date.UTC(year, month - 1, date + count));
    return utc.toISOString().slice(0, 10);
}

export function isTestIdentity(email, deviceId, env = process.env) {
    if (email && isTester(email, env)) return true;
    if (email && normalizeTesterEmail(email) === OWNER_EMAIL) return true;
    return false;
}

function num(value, max) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= max;
}

function clipActivityText(value, max) {
    return String(value || "").replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
}

export function validateActivityEvent(input) {
    if (!input || typeof input !== "object") return { error: "Invalid event." };
    const eventId = String(input.eventId || "").toLowerCase();
    const deviceId = String(input.deviceId || "").toLowerCase();
    if (!UUID.test(eventId) || !UUID.test(deviceId)) return { error: "Invalid event id." };
    if (!EVENTS.has(input.event)) return { error: "Unknown event." };
    const base = { eventId, deviceId, event: input.event };
    if (input.event === "activation_open" || input.event === "favorite_add" || input.event === "favorite_remove" || input.event === "activation_recommend_shown" || input.event === "activation_recommend_click") {
        if (!SLUG.test(input.slug || "")) return { error: "Invalid activation." };
        return { value: { ...base, slug: input.slug, entry: String(input.entry || "").slice(0, 40) } };
    }
    if (input.event === "activation_play") {
        if (!SLUG.test(input.slug || "") || !UUID.test(String(input.playId || ""))) return { error: "Invalid play." };
        if (!PLAY_STATES.has(input.state)) return { error: "Invalid play state." };
        if (!num(input.listenedSeconds, 8 * 3600)) return { error: "Invalid listened time." };
        const duration = input.durationSeconds == null ? null : input.durationSeconds;
        if (duration != null && !num(duration, 8 * 3600)) return { error: "Invalid duration." };
        const proportion = duration > 0 ? Math.round((input.listenedSeconds / duration) * 1000) / 1000 : null;
        return { value: { ...base, playId: String(input.playId).toLowerCase(), slug: input.slug, state: input.state, listenedSeconds: input.listenedSeconds, durationSeconds: duration, proportion, finished: input.state === "ended" } };
    }
    if (input.event === "finder_complete") {
        const scores = input.scores;
        if (!Array.isArray(scores) || scores.length !== 3 || scores.some((score) => !num(score, 10))) return { error: "Invalid finder scores." };
        if (!SLUG.test(input.slug || "")) return { error: "Invalid activation." };
        return { value: { ...base, slug: input.slug, scores, bodyOrMind: input.bodyOrMind === "body" ? "body" : "mind", pace: input.pace === "slow" ? "slow" : "move" } };
    }
    if (input.event === "reset_day") {
        if (!RESET_DAYS.includes(input.dayId)) return { error: "Invalid reset day." };
        return { value: { ...base, dayId: input.dayId, slug: RESET_SLUGS[input.dayId] } };
    }
    if (input.event === "gap_start") return { value: { ...base, surface: String(input.surface || "app").slice(0, 40) } };
    if (input.event === "gap_step") {
        const step = Number(input.step);
        if (![1, 2, 3].includes(step)) return { error: "Invalid GAP step." };
        return { value: { ...base, step } };
    }
    if (input.event === "gap_complete") return { value: { ...base } };
    if (input.event === "code_pull") {
        const code = String(input.code || "").trim().slice(0, 40);
        const name = String(input.name || "").trim().slice(0, 80);
        if (!code || !name) return { error: "Invalid code." };
        return { value: { ...base, code, name, card: String(input.card || "").slice(0, 80) } };
    }
    if (input.event === "presence") {
        if (!num(input.foregroundSeconds, 6 * 3600) || !num(input.backgroundAudioSeconds, 6 * 3600)) return { error: "Invalid presence." };
        return { value: { ...base, foregroundSeconds: input.foregroundSeconds, backgroundAudioSeconds: input.backgroundAudioSeconds } };
    }
    if (input.event === "chat_turn") {
        const chatId = String(input.chatId || "").slice(0, 40);
        if (!chatId) return { error: "Invalid chat." };
        return { value: { ...base, chatId, processSlug: String(input.processSlug || "").slice(0, 40) } };
    }
    if (input.event === "gap_reading" || input.event === "gap_shift" || input.event === "gap_next_tap" || input.event === "gap_next_listen") return { value: { ...base } };
    if (input.event === "nav") {
        const screen = String(input.screen || "").slice(0, 60);
        if (!screen) return { error: "Invalid screen." };
        const section = String(input.section || "").replace(/[\u0000-\u001f]/g, " ").replace(/\s+/g, " ").trim().slice(0, 80);
        const value = { ...base, screen };
        if (section) value.section = section;
        return { value };
    }
    if (input.event === "chat_card_tap") {
        const card = clipActivityText(input.card, 80);
        if (!card) return { error: "Invalid card." };
        return { value: { ...base, card } };
    }
    if (input.event === "layout_tap") {
        const target = clipActivityText(input.target, 80);
        if (!target) return { error: "Invalid target." };
        return { value: { ...base, target } };
    }
    if (input.event === "my_revolution") {
        const step = String(input.step || "").toLowerCase();
        if (!MY_REVOLUTION_STEP_SET.has(step)) return { error: "Invalid My Revolution step." };
        const value = { ...base, step };
        if (MY_REVOLUTION_ENTRIES.has(input.entry)) value.entry = input.entry;
        const stage = Number(input.stage);
        if ([1, 2, 3, 4, 5].includes(stage)) value.stage = stage;
        const id = String(input.id || "").toLowerCase();
        if (MY_REVOLUTION_ID.test(id)) value.id = id;
        if (SLUG.test(input.slug || "")) value.slug = input.slug;
        return { value };
    }
    if (input.event === "shifting_2027_card_tap") {
        // Usage tracker: a tap on the Shifting into 2027 Experience card (home cover, Home New row, Activations New).
        const source = String(input.source || "");
        if (!SHIFTING_2027_SOURCES.has(source)) return { error: "Invalid series source." };
        return { value: { ...base, source } };
    }
    if (input.event === "shifting_2027_item_tap") {
        // Usage tracker: a tap on Day 1, Day 2 or Day 3 inside the series.
        const item = String(input.item || "");
        if (!SHIFTING_2027_ITEMS.has(item)) return { error: "Invalid series item." };
        return { value: { ...base, item } };
    }
    if (input.event === "home_holidays_card_tap") {
        // Usage tracker: a tap on the Home for the Holidays card (Home New row, Activations New, Library). Opens and plays
        // are the normal activation_open / activation_play events for slug home-for-the-holidays.
        const source = String(input.source || "");
        if (!HOME_HOLIDAYS_SOURCES.has(source)) return { error: "Invalid holidays source." };
        return { value: { ...base, source } };
    }
    if (input.event === "lib_new_view") return { value: { ...base } };
    if (input.event === "lib_new_tap") {
        if (!SLUG.test(input.slug || "")) return { error: "Invalid activation." };
        return { value: { ...base, slug: input.slug } };
    }
    if (input.event === "get_the_app_view" || input.event === "get_the_app_tap") return { value: { ...base } };
    if (input.event === "energy_reading_2027_view" || input.event === "energy_reading_2027_tap") return { value: { ...base } };
    if (input.event === "energy_reading_2027_open" || input.event === "energy_reading_2027_ground" || input.event === "energy_reading_2027_seal" || input.event === "energy_reading_2027_offer_click" || input.event === "energy_reading_2027_email_tap" || input.event === "energy_reading_2027_home_tap" || input.event === "energy_reading_2027_bundle_view" || input.event === "energy_reading_2027_bundle_tap") return { value: { ...base } };
    if (input.event === "energy_reading_2027_ring") {
        const step = String(input.step || "").toLowerCase();
        if (!ENERGY_READING_RINGS.has(step)) return { error: "Invalid reading ring." };
        return { value: { ...base, step } };
    }
    if (input.event === "energy_reading_2027_part") {
        const step = String(input.step || "").toLowerCase();
        if (!ENERGY_READING_PARTS.has(step)) return { error: "Invalid reading part." };
        return { value: { ...base, step } };
    }
    if (input.event === "go_deeper_book_tap" || input.event === "program_finder_tap" || input.event === "program_finder_offer" || input.event === "my_gaps_open" || input.event === "my_codes_open") {
        const value = { ...base };
        const source = clipActivityText(input.source, 80);
        if (source) value.source = source;
        return { value };
    }
    if (input.event === "session_hold") {
        if (!SESSION_HOLD_KINDS.has(input.kind)) return { error: "Invalid session kind." };
        return { value: { ...base, kind: input.kind } };
    }
    if (input.event === "owner_signout") {
        // Usage tracker for the owner panel's Sign out (one member) and Sign out all members.
        if (!OWNER_SIGNOUT_MODES.has(input.mode)) return { error: "Invalid sign-out mode." };
        if (!num(input.sessionsRevoked, 100000) || !num(input.members, 100000)) return { error: "Invalid sign-out count." };
        const value = { ...base, mode: input.mode, sessionsRevoked: input.sessionsRevoked, members: input.members };
        const target = clipActivityText(input.target, 120).toLowerCase();
        if (input.mode === "single" && target) value.target = target;
        return { value };
    }
    if (input.event === "activation_finder_start") return { value: { ...base } };
    if (input.event === "activation_finder_complete") {
        const activation = clipActivityText(input.activation, 80);
        const value = { ...base };
        if (activation) value.activation = activation;
        return { value };
    }
    return { error: "Unknown event." };
}

export function stampActivity(value, { now, email, verified }) {
    const when = torontoParts(now);
    return {
        ...value,
        verified: verified === true,
        memberEmail: verified ? normalizeTesterEmail(email) : null,
        isTest: verified ? isTestIdentity(email, value.deviceId) : false,
        at: new Date(now).toISOString(),
        torontoDay: when.torontoDay,
        weekday: when.weekday,
    };
}

function mergeActivityRow(prev, next) {
    if (!prev) return next;
    if (!next) return prev;
    if (prev.event !== "activation_play" || next.event !== "activation_play") return prev;
    const nextEarlier = String(next.at || "") < String(prev.at || "");
    const finished = prev.finished === true || next.finished === true || prev.state === "ended" || next.state === "ended";
    return {
        ...prev,
        listenedSeconds: Math.max(Number(prev.listenedSeconds) || 0, Number(next.listenedSeconds) || 0),
        finished,
        state: finished ? "ended" : prev.state,
        proportion: next.proportion != null ? next.proportion : prev.proportion,
        durationSeconds: Number(next.durationSeconds) > 0 ? next.durationSeconds : prev.durationSeconds,
        at: nextEarlier ? next.at : prev.at,
        torontoDay: nextEarlier ? next.torontoDay : prev.torontoDay,
        weekday: nextEarlier ? next.weekday : prev.weekday,
    };
}

export function dedupeActivity(rows) {
    const map = new Map();
    const order = [];
    for (const row of rows) {
        if (!row || !row.eventId) continue;
        if (!map.has(row.eventId)) order.push(row.eventId);
        map.set(row.eventId, mergeActivityRow(map.get(row.eventId), row));
    }
    return order.map((id) => map.get(id));
}

function inRange(row, from, to) {
    if (!row.torontoDay) return false;
    if (from && row.torontoDay < from) return false;
    if (to && row.torontoDay > to) return false;
    return true;
}

const ER2027_ANON_STEPS = [
    ["opens", "energy_reading_2027_open", ""],
    ["grounds", "energy_reading_2027_ground", ""],
    ["ringName", "energy_reading_2027_ring", "name"],
    ["ringTime", "energy_reading_2027_ring", "time"],
    ["ringLocation", "energy_reading_2027_ring", "location"],
    ["partPersonal", "energy_reading_2027_part", "personal"],
    ["partGrowth", "energy_reading_2027_part", "growth"],
    ["partExpansion", "energy_reading_2027_part", "expansion"],
    ["seals", "energy_reading_2027_seal", ""],
    ["offerClicks", "energy_reading_2027_offer_click", ""],
    ["emailTaps", "energy_reading_2027_email_tap", ""],
    ["bundleViews", "energy_reading_2027_bundle_view", ""],
    ["bundleTaps", "energy_reading_2027_bundle_tap", ""],
];

// Opt-in visitors reach the reading without an app sign-in, so their rows are unverified.
// Count them by browser (device id), one per step, so the reading funnel includes them.
function energyReadingAnonymous(rows) {
    const out = {
        note: "2027 Energy Reading visitors without an app sign-in, such as people arriving from the Kajabi opt-in. Counted by browser, one per step. Not members, no email stored.",
    };
    for (const [key, event, step] of ER2027_ANON_STEPS) {
        out[key] = new Set(rows.filter((row) => row.event === event && (!step || row.step === step)).map((row) => row.deviceId)).size;
    }
    return out;
}

function summarize(rows) {
    return {
        events: rows.length,
        shown: true,
        separateFromVerifiedTotals: true,
        activationOpens: rows.filter((row) => row.event === "activation_open").length,
        recommendShown: rows.filter((row) => row.event === "activation_recommend_shown").length,
        recommendClicks: rows.filter((row) => row.event === "activation_recommend_click").length,
        playStarts: new Set(rows.filter((row) => row.event === "activation_play").map((row) => row.playId)).size,
        chatTurns: rows.filter((row) => row.event === "chat_turn").length,
        finderCompletes: rows.filter((row) => row.event === "finder_complete").length,
        resetDayMarks: rows.filter((row) => row.event === "reset_day").length,
        gapStarts: rows.filter((row) => row.event === "gap_start").length,
        gapReadings: rows.filter((row) => row.event === "gap_reading").length,
        gapShifts: rows.filter((row) => row.event === "gap_shift").length,
        codePulls: rows.filter((row) => row.event === "code_pull").length,
    };
}

export function buildOwnerReport(rows, { from = "", to = "", now = Date.now(), includeTesters = false, includeUnverified = false } = {}) {
    const all = dedupeActivity(rows);
    const verified = all.filter((row) => row.verified === true);
    const unverified = all.filter((row) => row.verified !== true);
    const scoped = verified.filter((row) => (includeTesters || row.isTest !== true) && inRange(row, from, to));
    const unverifiedScoped = unverified.filter((row) => inRange(row, from, to));
    const plays = new Map();
    for (const row of scoped.filter((item) => item.event === "activation_play")) {
        const prev = plays.get(row.playId) || { playId: row.playId, slug: row.slug, listenedSeconds: 0, finished: false, memberEmail: row.memberEmail, torontoDay: row.torontoDay, at: row.at };
        prev.listenedSeconds = Math.max(prev.listenedSeconds, Number(row.listenedSeconds) || 0);
        prev.finished = prev.finished || row.finished === true || row.state === "ended";
        if (row.proportion != null) prev.proportion = row.proportion;
        if (!prev.at || String(row.at) < String(prev.at)) {
            prev.at = row.at;
            prev.torontoDay = row.torontoDay;
        }
        plays.set(row.playId, prev);
    }
    const playRows = [...plays.values()];
    const bySlug = new Map();
    for (const play of playRows) {
        const bucket = bySlug.get(play.slug) || { slug: play.slug, starts: 0, listenedSeconds: 0, finishes: 0 };
        bucket.starts += 1;
        bucket.listenedSeconds = Math.round((bucket.listenedSeconds + play.listenedSeconds) * 10) / 10;
        if (play.finished) bucket.finishes += 1;
        bySlug.set(play.slug, bucket);
    }
    const top = [...bySlug.values()].sort((a, b) => b.starts - a.starts || b.listenedSeconds - a.listenedSeconds || a.slug.localeCompare(b.slug)).slice(0, 5)
        .map((row, index) => ({ rank: index + 1, ...row }));
    const opens = scoped.filter((row) => row.event === "activation_open").length;
    const finder = scoped.filter((row) => row.event === "finder_complete");
    const reset = scoped.filter((row) => row.event === "reset_day");
    const resetMembers = new Map();
    for (const row of reset) {
        const key = row.memberEmail || row.deviceId;
        const days = resetMembers.get(key) || new Set();
        days.add(row.dayId);
        resetMembers.set(key, days);
    }
    const resetComplete = [...resetMembers.values()].filter((days) => RESET_DAYS.every((day) => days.has(day))).length;
    const today = torontoParts(now || Date.now()).torontoDay;
    const matureBefore = addTorontoDays(today, -1);
    const startsByDay = new Map();
    for (const play of playRows) {
        if (!play.torontoDay || play.torontoDay >= matureBefore) continue;
        const list = startsByDay.get(play.torontoDay) || [];
        list.push(play);
        startsByDay.set(play.torontoDay, list);
    }
    const cohorts = [...startsByDay.entries()].map(([day, list]) => {
        const next = addTorontoDays(day, 1);
        const people = new Set(list.map((play) => play.memberEmail).filter(Boolean));
        const returned = new Set(scoped.filter((row) => row.torontoDay === next && people.has(row.memberEmail)).map((row) => row.memberEmail));
        return { day, starts: people.size, returnedNextDay: returned.size, mature: true };
    });
    return {
        coverage: {
            verifiedEvents: verified.length,
            unverifiedEvents: unverified.length,
            unverifiedIncludedInAggregates: false,
            testersIncludedInAggregates: includeTesters === true,
            gap: COVERAGE_GAP,
            legacyNote: "Chat counts, current favorites, and code pulls saved before a server session are labelled unverified because the email was supplied by the browser.",
        },
        totals: {
            activationOpens: opens,
            recommendShown: scoped.filter((row) => row.event === "activation_recommend_shown").length,
            recommendClicks: scoped.filter((row) => row.event === "activation_recommend_click").length,
            playStarts: playRows.length,
            naturalFinishes: playRows.filter((play) => play.finished).length,
            finderCompletes: finder.length,
            resetDayMarks: reset.length,
            resetSeriesCompletes: resetComplete,
            gapStarts: scoped.filter((row) => row.event === "gap_start").length,
            gapCompletes: scoped.filter((row) => row.event === "gap_complete").length,
            codePulls: scoped.filter((row) => row.event === "code_pull").length,
            chatTurns: scoped.filter((row) => row.event === "chat_turn").length,
            gapReadings: scoped.filter((row) => row.event === "gap_reading").length,
            gapShifts: scoped.filter((row) => row.event === "gap_shift").length,
            foregroundSeconds: scoped.filter((row) => row.event === "presence").reduce((sum, row) => sum + row.foregroundSeconds, 0),
            backgroundAudioSeconds: scoped.filter((row) => row.event === "presence").reduce((sum, row) => sum + row.backgroundAudioSeconds, 0),
        },
        getTheApp: {
            note: "Get the App on Profile. Views are openings of Profile while the section is showing. Taps are silent and do not change what members see. Counts are events, not members.",
            views: scoped.filter((row) => row.event === "get_the_app_view").length,
            taps: scoped.filter((row) => row.event === "get_the_app_tap").length,
        },
        energyReading2027: {
            note: "2027 Energy Reading. Home views are openings of Home while the card is showing. Home taps open the reading. Open is the reading page starting (grounding shown). Ground is the breath orb. Rings and parts are how far they got. Seal is a finished reading (the Shifting into 2027 Bundle card came into view). Bundle views and taps are that card and its Open in Revolutionary Healer button. Offer is the former 1-1 / $397 session. Email and Home are the other buttons. All of this is silent and does not change what members see. Counts are events, not members.",
            views: scoped.filter((row) => row.event === "energy_reading_2027_view").length,
            taps: scoped.filter((row) => row.event === "energy_reading_2027_tap").length,
            opens: scoped.filter((row) => row.event === "energy_reading_2027_open").length,
            grounds: scoped.filter((row) => row.event === "energy_reading_2027_ground").length,
            ringName: scoped.filter((row) => row.event === "energy_reading_2027_ring" && row.step === "name").length,
            ringTime: scoped.filter((row) => row.event === "energy_reading_2027_ring" && row.step === "time").length,
            ringLocation: scoped.filter((row) => row.event === "energy_reading_2027_ring" && row.step === "location").length,
            partPersonal: scoped.filter((row) => row.event === "energy_reading_2027_part" && row.step === "personal").length,
            partGrowth: scoped.filter((row) => row.event === "energy_reading_2027_part" && row.step === "growth").length,
            partExpansion: scoped.filter((row) => row.event === "energy_reading_2027_part" && row.step === "expansion").length,
            seals: scoped.filter((row) => row.event === "energy_reading_2027_seal").length,
            offerClicks: scoped.filter((row) => row.event === "energy_reading_2027_offer_click").length,
            emailTaps: scoped.filter((row) => row.event === "energy_reading_2027_email_tap").length,
            homeTaps: scoped.filter((row) => row.event === "energy_reading_2027_home_tap").length,
            bundleViews: scoped.filter((row) => row.event === "energy_reading_2027_bundle_view").length,
            bundleTaps: scoped.filter((row) => row.event === "energy_reading_2027_bundle_tap").length,
        },
        myRevolution: myRevolutionReport(scoped),
        sessionHold: {
            note: "Sign-in held through listening. Silent recoveries are failed session checks that fixed themselves. Deferred are failed checks held back while audio played. Forced are real sign-outs. Counts are events, not members.",
            silentRecoveries: scoped.filter((row) => row.event === "session_hold" && row.kind === "silent_recovery").length,
            deferredReauths: scoped.filter((row) => row.event === "session_hold" && row.kind === "deferred_reauth").length,
            forcedSignOuts: scoped.filter((row) => row.event === "session_hold" && row.kind === "forced_signout").length,
            cookieBlockedBrowsers: scoped.filter((row) => row.event === "session_hold" && row.kind === "cookie_blocked").length,
        },
        top5: top,
        cohorts,
        lastScreens: lastScreens(scoped),
        lastScreenNote: "Last observed screen in the range. This is not a claim that the member abandoned there.",
        offerClicks: offerClicks(verified.filter((row) => inRange(row, from, to))),
        offerClicksNote: "1-1 booking and Program Finder clicks. Includes owner and tester rows, marked isTest, because those are the people who can reach the tester layout. Identity is the verified sign-in email. A browser-typed email is not stored. Rows without a server session stay unverified and are not in this list.",
        energyReading2027Anonymous: energyReadingAnonymous(unverifiedScoped),
        unverifiedSummary: includeUnverified ? summarize(unverifiedScoped) : { events: unverified.length, shown: false },
        idempotency: IDEMPOTENCY_NOTE,
    };
}

function myRevolutionReport(rows) {
    const mine = rows.filter((row) => row.event === "my_revolution");
    const members = (list) => new Set(list.map((row) => row.memberEmail).filter(Boolean)).size;
    const steps = {};
    for (const step of MY_REVOLUTION_STEPS) {
        const list = mine.filter((row) => row.step === step);
        if (list.length) steps[step] = { events: list.length, members: members(list) };
    }
    const count = (step, key) => {
        const out = {};
        for (const row of mine.filter((r) => r.step === step && r[key])) out[row[key]] = (out[row[key]] || 0) + 1;
        return out;
    };
    return {
        note: "New My Revolution (Rachael and Ray only while MY_REVOLUTION_ASSESSMENT=list). Entry card views and taps, assessment steps, pages opened, taps by control, check-ins completed and activations opened from it. Silent. Events and distinct members.",
        members: members(mine),
        steps,
        pages: count("page_view", "id"),
        taps: count("tap", "id"),
        activationsOpened: count("activation_open", "slug"),
    };
}

const OFFER_EVENTS = new Set(["go_deeper_book_tap", "program_finder_tap", "program_finder_offer", "energy_reading_2027_offer_click"]);

function offerClicks(rows) {
    const people = new Set();
    const clicks = rows.filter((row) => OFFER_EVENTS.has(row.event)).map((row) => {
        const email = row.memberEmail || "";
        if (email) people.add(email);
        return {
            event: row.event,
            source: row.source || "",
            memberEmail: email,
            at: row.at,
            isTest: row.isTest === true,
        };
    }).sort((a, b) => String(b.at).localeCompare(String(a.at)));
    const byEvent = {};
    for (const name of OFFER_EVENTS) {
        const list = clicks.filter((row) => row.event === name);
        const who = new Set(list.map((row) => row.memberEmail).filter(Boolean));
        byEvent[name] = { clicks: list.length, people: who.size };
    }
    return { clicks, byEvent, people: people.size };
}

function lastScreens(rows) {
    const byMember = new Map();
    for (const row of rows.filter((item) => item.event === "nav")) {
        const prev = byMember.get(row.memberEmail);
        if (!prev || prev.at < row.at) byMember.set(row.memberEmail, { memberEmail: row.memberEmail, screen: row.screen, at: row.at });
    }
    return [...byMember.values()];
}

export function memberTimeline(rows, email) {
    const normalized = normalizeTesterEmail(email);
    return dedupeActivity(rows).filter((row) => row.verified === true && row.memberEmail === normalized)
        .sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

export function reportRangeError(from, to) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(from || "") || !/^\d{4}-\d{2}-\d{2}$/.test(to || "")) {
        return "Choose a start and end date. A report is complete only after every matching row in that range is read.";
    }
    if (from > to) return "The start date is after the end date.";
    const span = Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000);
    if (span > REPORT_RANGE_DAYS) {
        return `Split this into ranges of ${REPORT_RANGE_DAYS} days or fewer. Airtable cannot keep a running total safely, and one continuation cannot hold an unbounded history.`;
    }
    return "";
}

function rowKey(row) {
    return { at: String(row.at || ""), recordId: String(row.recordId || row.eventId || "") };
}

export function pageActivityRows(rows, { pageSize = REPORT_PAGE_SIZE, cursor = null } = {}) {
    const size = Math.min(REPORT_PAGE_SIZE, Math.max(1, Number(pageSize) || REPORT_PAGE_SIZE));
    const sorted = [...(rows || [])].filter((row) => row && row.at).sort((a, b) => {
        const byTime = String(b.at).localeCompare(String(a.at));
        if (byTime) return byTime;
        return rowKey(b).recordId.localeCompare(rowKey(a).recordId);
    });
    let start = 0;
    if (cursor && cursor.at) {
        const at = String(cursor.at);
        const id = String(cursor.recordId || "");
        start = sorted.findIndex((row) => {
            const key = rowKey(row);
            return key.at < at || (key.at === at && key.recordId < id);
        });
        if (start < 0) start = sorted.length;
    }
    const page = sorted.slice(start, start + size);
    const last = page[page.length - 1];
    const nextCursor = page.length === size && last ? rowKey(last) : null;
    return { rows: page, nextCursor, pageSize: size };
}

export function projectReport(rows, { done, from, to, now, includeTesters, includeUnverified, member }) {
    const merged = dedupeActivity(rows);
    if (!done) {
        return {
            ready: false,
            rows: merged,
            body: {
                ready: false,
                scan: { complete: false, rowsRead: merged.length, pageSize: REPORT_PAGE_SIZE, nextCursor: null },
                totals: null,
                top5: null,
                cohorts: null,
                timeline: [],
            },
        };
    }
    const report = buildOwnerReport(merged, { from, to, now, includeTesters, includeUnverified });
    return {
        ready: true,
        rows: merged,
        body: {
            ...report,
            ready: true,
            timeline: member ? memberTimeline(merged, member) : [],
            scan: { complete: true, rowsRead: merged.length, pageSize: REPORT_PAGE_SIZE, nextCursor: null },
        },
    };
}
