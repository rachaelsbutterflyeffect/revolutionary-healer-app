// My Revolution state, saved on the server (Dec 14 2026).
// One row per member on the existing Events table: type "my_revolution_state", meta = JSON { memberEmail, updatedAt, keys, summary }.
// No columns are added. Existing rows are never changed or deleted; only this member's own my_revolution_state row is created or updated.
// The email always comes from the verified session, never from the browser.

import Airtable from "airtable";

export const MYREV_STATE_TYPE = "my_revolution_state";
export const META_LIMIT = 95000; // Airtable long text holds about 100k characters
export const KEY_LIMIT = 40000;
// The browser keys that make up a member's My Revolution. "@rec", "@draft" and "@tour" stand for the per-email keys
// (mr_mock_rec_<email>, rh_myrev_<email>, mm_tour_<email>).
export const SYNC_KEYS = [
    "@rec", "@draft", "@tour",
    "mm_app_results", "mm_first_name", "rh90_state", "rh90_events", "rh90_ci", "mm_drip", "mm_daily_logs", "mm_daily_plan",
    "mm_chat_signal", "mm_open_days", "mm_rev_history", "mm_prev_rec", "mm_addphone", "mm_demo_act_done",
];
const KEY_SET = new Set(SYNC_KEYS);
// Trimmed first (oldest entries dropped) when a member's saved data gets too big.
const TRIMMABLE = ["rh90_events", "mm_daily_logs", "mm_open_days", "mm_rev_history", "rh90_ci"];

export class MyRevolutionStorageError extends Error {
    constructor(message) { super(message); this.name = "MyRevolutionStorageError"; this.code = "my_revolution_storage_unavailable"; }
}

export function normEmail(email) {
    return String(email || "").trim().toLowerCase().replace(/["'\\\s]/g, "");
}

function trimArrayJson(raw, keep) {
    try {
        const v = JSON.parse(raw);
        if (Array.isArray(v)) return JSON.stringify(v.slice(-keep));
        if (v && typeof v === "object") {
            const entries = Object.entries(v);
            if (entries.length > keep) return JSON.stringify(Object.fromEntries(entries.slice(-keep)));
        }
    } catch { /* not JSON: leave */ }
    return raw;
}

/** Keeps only known keys with string values, each under KEY_LIMIT. Returns { keys } or { error }. */
export function cleanKeys(input) {
    if (!input || typeof input !== "object" || Array.isArray(input)) return { error: "No data." };
    const keys = {};
    for (const [k, v] of Object.entries(input)) {
        if (!KEY_SET.has(k) || typeof v !== "string") continue;
        let val = v;
        if (val.length > KEY_LIMIT && TRIMMABLE.includes(k)) val = trimArrayJson(val, 60);
        if (val.length > KEY_LIMIT) continue;
        keys[k] = val;
    }
    if (!Object.keys(keys).length) return { error: "No data." };
    return { keys };
}

function parse(raw) { try { return JSON.parse(raw); } catch { return null; } }
function clip(s, n) { return String(s == null ? "" : s).slice(0, n); }

/** What the owner sees: the Revolution name, section, focus and recommended activations, and when it was finished. */
export function summarize(keys) {
    const rec = parse(keys["@rec"] || "");
    const res = parse(keys["mm_app_results"] || "");
    const rev = (rec && rec.revolution) || {};
    const reco = res && res.reco ? res.reco : null;
    const tax = (res && res.taxonomy) || null;
    const primaryPath = tax && Array.isArray(tax.paths) ? tax.paths.find((p) => p && p.path === tax.primary) || tax.paths[0] : null;
    const mb = (res && res.mb) || (tax && tax.mb) || null;
    const subcategory = (mb && (mb.primaryName || mb.title)) || (primaryPath && (primaryPath.subcategoryName || primaryPath.subcategory)) || (tax && tax.primary_subcategory) || "";
    const activations = [];
    const seen = new Set();
    const add = (x) => {
        if (activations.length >= 12 || !x) return;
        const slug = typeof x === "string" ? x : (x.slug || x.id || "");
        const title = typeof x === "string" ? "" : (x.title || x.name || "");
        const k = String(slug || title);
        if (!k || seen.has(k)) return;
        seen.add(k); activations.push({ title: clip(title, 120), slug: clip(slug, 80) });
    };
    // Weekly plan first (the order the member gets them), then the planned list, then the main-focus activations.
    if (reco && Array.isArray(reco.queue)) reco.queue.forEach(add);
    if (reco && Array.isArray(reco.planned)) reco.planned.forEach(add);
    if (mb && Array.isArray(mb.activations)) mb.activations.forEach(add);
    if (primaryPath && Array.isArray(primaryPath.activations)) primaryPath.activations.forEach(add);
    if (!activations.length) (function walk(v, depth) {
        if (!v || depth > 4 || activations.length >= 12 || typeof v !== "object") return;
        if (Array.isArray(v)) { v.forEach((x) => walk(x, depth + 1)); return; }
        if (typeof v.slug === "string") { add(v); return; }
        Object.values(v).forEach((x) => walk(x, depth + 1));
    })(reco, 0);
    const ci = parse(keys["mm_daily_logs"] || "");
    return {
        memberName: memberName(keys),
        finished: !!(rec && rec.status === "confirmed"),
        finishedAt: (rec && rec.confirmedAt) || null,
        startDate: (rec && rec.startDate) || null,
        revolution: clip(rev.name || (res && res.name) || "", 160),
        section: clip((res && (res.areaLabel || res.category)) || rev.category || "", 80),
        subcategory: clip(subcategory, 120),
        focus: clip((res && res.together) || "", 240),
        goal: clip((res && res.goal) || rev.goal || "", 300),
        outcome: clip((res && res.outcome) || rev.outcome || "", 300),
        recommendedActivations: activations,
        checkIns: Array.isArray(ci) ? ci.length : 0,
        inProgress: !(rec && rec.status === "confirmed") && !!keys["@draft"],
    };
}

/** The name the member typed in the assessment ("First, what should we call you?"). Saved with her Revolution as mm_first_name
 *  (also kept in the draft's profile). "" when she has not given one. */
export function memberName(keys) {
    const k = keys || {};
    let n = typeof k.mm_first_name === "string" ? k.mm_first_name : "";
    if (!n.trim()) {
        const d = parse(k["@draft"] || "");
        const p = d && ((d.state && d.state.profile) || d.profile);
        if (p && typeof p.name === "string") n = p.name;
    }
    n = String(n || "").replace(/\s+/g, " ").trim().slice(0, 40);
    return n && !/@/.test(n) ? n : "";
}

/** Builds the stored meta. Drops the oldest log entries if it is too long; null if it still does not fit. */
export function buildMeta(email, keys, now = Date.now()) {
    const out = { ...keys };
    const make = () => JSON.stringify({ memberEmail: normEmail(email), updatedAt: new Date(now).toISOString(), keys: out, summary: summarize(out) });
    let meta = make();
    for (const keep of [120, 40, 10]) {
        if (meta.length <= META_LIMIT) break;
        for (const k of TRIMMABLE) if (out[k]) out[k] = trimArrayJson(out[k], keep);
        meta = make();
    }
    return meta.length <= META_LIMIT ? meta : null;
}

export function parseState(record) {
    if (!record || !record.fields || record.fields.type !== MYREV_STATE_TYPE) return null;
    const meta = parse(record.fields.meta || "");
    if (!meta || !meta.memberEmail || !meta.keys) return null;
    return { ...meta, recordId: record.id };
}

export function withTimeout(promise, ms, label) {
    let t;
    return Promise.race([promise, new Promise((_, rej) => { t = setTimeout(() => rej(new MyRevolutionStorageError(label + " timed out.")), ms); })])
        .finally(() => clearTimeout(t));
}

// One save at a time per member in this server, so two quick saves never create two rows.
function serialize() {
    const chains = new Map();
    return (key, job) => {
        const prev = chains.get(key) || Promise.resolve();
        const next = prev.catch(() => {}).then(job);
        chains.set(key, next);
        next.finally(() => { if (chains.get(key) === next) chains.delete(key); }).catch(() => {});
        return next;
    };
}

export function createMemoryMyRevolutionStore() {
    const rows = [];
    const lock = serialize();
    return {
        rows,
        async get(email) {
            const e = normEmail(email);
            return rows.filter((r) => r.memberEmail === e).sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0] || null;
        },
        async save(email, keys, now = Date.now()) {
            const e = normEmail(email);
            return lock(e, async () => {
                const meta = buildMeta(e, keys, now);
                if (!meta) return null;
                const value = JSON.parse(meta);
                const i = rows.findIndex((r) => r.memberEmail === e);
                if (i >= 0) rows[i] = { ...value, recordId: rows[i].recordId }; else rows.push({ ...value, recordId: "rec" + (rows.length + 1) });
                return value;
            });
        },
        async listAll() { return rows.slice(); },
    };
}

let baseClient;
function base(env) {
    if (!env.AIRTABLE_API_KEY || !env.AIRTABLE_BASE_ID) throw new MyRevolutionStorageError("AIRTABLE_API_KEY and AIRTABLE_BASE_ID are required. Nothing was written.");
    if (!baseClient) baseClient = new Airtable({ apiKey: env.AIRTABLE_API_KEY }).base(env.AIRTABLE_BASE_ID);
    return baseClient;
}

export function createAirtableMyRevolutionStore(env = process.env) {
    const lock = serialize();
    async function find(email) {
        const e = normEmail(email);
        if (!e || !/^[^@\s]+@[^@\s]+$/.test(e)) return null;
        const records = await base(env)("Events").select({
            filterByFormula: 'AND({type}="' + MYREV_STATE_TYPE + '", FIND(\'"memberEmail":"' + e + '"\', {meta}))',
            maxRecords: 5,
            fields: ["type", "meta", "created_at"],
        }).firstPage();
        return records.map(parseState).filter((r) => r && r.memberEmail === e)
            .sort((a, b) => String(b.updatedAt).localeCompare(String(a.updatedAt)))[0] || null;
    }
    return {
        get: (email) => withTimeout(find(email), 4000, "My Revolution read"),
        async save(email, keys, now = Date.now()) {
            const e = normEmail(email);
            return lock(e, async () => {
                const meta = buildMeta(e, keys, now);
                if (!meta) return null;
                const existing = await find(e);
                if (existing) await base(env)("Events").update(existing.recordId, { meta });
                else await base(env)("Events").create({ type: MYREV_STATE_TYPE, meta, created_at: new Date(now).toISOString() });
                return JSON.parse(meta);
            });
        },
        async listAll() {
            const records = await base(env)("Events").select({
                filterByFormula: '{type}="' + MYREV_STATE_TYPE + '"',
                fields: ["type", "meta", "created_at"],
            }).all();
            return records.map(parseState).filter(Boolean);
        },
    };
}
