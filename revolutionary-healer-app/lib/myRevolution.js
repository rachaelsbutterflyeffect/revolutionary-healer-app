// My Revolution initial assessment (MY_REVOLUTION_ASSESSMENT, Phase 1): storage, history insights and AI helpers.
//
// Storage follows the code_pull pattern: one Events row per member, type "my_revolution", meta JSON that starts
// with the member's email. Existing table and fields, so neither Airtable base needs a schema change.
//   meta = { email, status: "draft" | "confirmed" | "superseded", entry, state, revolution, consent,
//            startDate, targetDate, customDate, confirmedAt, aggregate, updatedAt }
// Duplicate Revolutions are prevented here: a member has at most one live row. Saves and confirms always reuse
// the oldest row, a confirm on an already confirmed Revolution returns the saved one unchanged, and if two rows
// were ever created by a race, the later ones are marked "superseded" and never shown.
// "aggregate" holds only non-identifying fields (category, themes, baselines, milestone length) so anonymized,
// grouped progress insights can be built later. Nothing reads it yet and no statistics are shown to members.
//
// Historical data (GAP results, Shifts, memories, chat summaries) is read ONLY after the member says yes on the
// welcome screen, and only to suggest insights they confirm, change or leave out. It never sets a baseline.

import Anthropic from "@anthropic-ai/sdk";
import config from "../public/rf-myrev-config.js";
import sgConfig from "../public/rf-sg-config.js";
import { torontoParts, addTorontoDays } from "./activity.js";

export const MY_REVOLUTION_TYPE = "my_revolution";
export const DEFAULT_DAYS = config.defaultDays || 90;
const CATEGORY_IDS = config.CATEGORIES.map((c) => c.id);
const THEME_IDS = Object.keys(config.THEMES);
const MAX_STATE_CHARS = 60000;
const BANNED = /\bsticky\b/i;

const clip = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").trim().slice(0, n);
const pct = (v) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.max(0, Math.min(100, n)) : 0; };
const isDay = (v) => /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")) && !Number.isNaN(Date.parse(`${v}T00:00:00Z`));
const daysBetween = (a, b) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86400000);

export function todayToronto(now = Date.now()) { return torontoParts(now).torontoDay; }
export function defaultTargetDate(startDay, days = DEFAULT_DAYS) { return addTorontoDays(startDay, days); }

export function safeEmail(email) {
    const e = String(email || "").trim().toLowerCase();
    if (!e || !e.includes("@") || /["'\\\s]/.test(e) || e.length > 200) return "";
    return e;
}

export function parseRow(record) {
    let meta = {};
    try { meta = JSON.parse(record?.fields?.meta || "{}") || {}; } catch { meta = {}; }
    return { id: record.id, createdAt: record?.fields?.created_at || "", meta };
}

// Oldest confirmed row wins, else the oldest draft. Everything else is a duplicate.
export function pickPrimary(rows) {
    const live = rows.filter((r) => r.meta && r.meta.status !== "superseded");
    const byAge = (a, b) => String(a.createdAt).localeCompare(String(b.createdAt)) || String(a.id).localeCompare(String(b.id));
    const confirmed = live.filter((r) => r.meta.status === "confirmed").sort(byAge);
    const drafts = live.filter((r) => r.meta.status !== "confirmed").sort(byAge);
    const primary = confirmed[0] || drafts[0] || null;
    return { primary, duplicates: live.filter((r) => r !== primary) };
}

// Client state is the member's answers and where they are. Cap sizes; never trust it for identity.
export function sanitizeState(state) {
    if (!state || typeof state !== "object") return {};
    const walk = (v, depth) => {
        if (depth > 6) return null;
        if (typeof v === "string") return clip(v, 800);
        if (typeof v === "number") return Number.isFinite(v) ? v : 0;
        if (typeof v === "boolean" || v === null) return v;
        if (Array.isArray(v)) return v.slice(0, 40).map((x) => walk(x, depth + 1));
        if (typeof v === "object") {
            const out = {};
            for (const k of Object.keys(v).slice(0, 80)) { if (/^[A-Za-z0-9_\-]{1,40}$/.test(k)) out[k] = walk(v[k], depth + 1); }
            return out;
        }
        return null;
    };
    const out = walk(state, 0) || {};
    if (JSON.stringify(out).length > MAX_STATE_CHARS) throw Object.assign(new Error("Assessment is too large to save."), { status: 413 });
    return out;
}

export function sanitizeRevolution(rev, { startDay } = {}) {
    if (!rev || typeof rev !== "object") throw Object.assign(new Error("Missing Revolution."), { status: 400 });
    const category = CATEGORY_IDS.includes(rev.category) ? rev.category : "";
    if (!category) throw Object.assign(new Error("Pick a category first."), { status: 400 });
    const indicators = (Array.isArray(rev.indicators) ? rev.indicators : []).slice(0, 3).map((i) => ({ id: clip(i && i.id, 40), label: clip(i && i.label, 60), baseline: pct(i && i.baseline) })).filter((i) => i.label);
    if (indicators.length !== 3) throw Object.assign(new Error("Three indicators are needed."), { status: 400 });
    const out = {
        category,
        name: clip(rev.name, 80) || "My Revolution",
        goal: clip(rev.goal, 220),
        outcome: clip(rev.outcome, 320),
        indicators,
        baseline: pct(rev.baseline),
        holistic: pct(rev.holistic),
        holisticDetail: {},
        patterns: (Array.isArray(rev.patterns) ? rev.patterns : []).slice(0, 5).map((p) => clip(p, 80)).filter(Boolean),
        themes: (Array.isArray(rev.themes) ? rev.themes : []).filter((t) => THEME_IDS.includes(t)).slice(0, 10),
        customDate: rev.customDate === true,
        targetDate: "",
    };
    // Spiritual Gifts picks: only slugs the data file knows (live or planned) are kept. Titles and media are never stored; they are read from the library.
    if (category === "spiritual-gifts") {
        const known = new Set(sgConfig.allSlugs());
        const slugs = (Array.isArray(rev.recommended) ? rev.recommended : []).map((s) => clip(s, 80)).filter((s, i, all) => known.has(s) && all.indexOf(s) === i).slice(0, 6);
        if (slugs.length) out.recommended = slugs;
        if (Object.prototype.hasOwnProperty.call(sgConfig.SUBCATEGORY_ACTIVATIONS, rev.focus)) out.focus = rev.focus;
        const pats = (Array.isArray(rev.confirmedPatterns) ? rev.confirmedPatterns : []).filter((p, i, all) => Object.prototype.hasOwnProperty.call(sgConfig.PATTERN_ACTIVATIONS, p) && all.indexOf(p) === i).slice(0, 3);
        if (pats.length) out.confirmedPatterns = pats;
    }
    if (rev.holisticDetail && typeof rev.holisticDetail === "object") {
        for (const k of Object.keys(rev.holisticDetail).slice(0, 12)) if (/^[a-z]{1,20}$/.test(k)) out.holisticDetail[k] = pct(rev.holisticDetail[k]);
    }
    if (out.customDate) {
        if (!isDay(rev.targetDate)) throw Object.assign(new Error("Pick a real date."), { status: 400 });
        if (startDay) {
            const gap = daysBetween(startDay, rev.targetDate);
            if (gap < 7 || gap > 730) throw Object.assign(new Error("Pick a date between one week and two years from today."), { status: 400 });
        }
        out.targetDate = rev.targetDate;
    }
    return out;
}

function aggregateOf(revolution, startDate, targetDate) {
    return {
        category: revolution.category,
        themes: revolution.themes,
        baseline: revolution.baseline,
        holistic: revolution.holistic,
        indicatorBaselines: revolution.indicators.map((i) => i.baseline),
        targetDays: daysBetween(startDate, targetDate),
        customDate: revolution.customDate,
    };
}

// ---- store (Airtable Events by default; injectable for tests) ----
export async function defaultStore() {
    const a = await import("./airtable.js");
    return {
        list: async (email) => (await a.listEventsForEmail(MY_REVOLUTION_TYPE, email)).map(parseRow),
        create: async (meta, memberId) => parseRow(await a.logEvent(MY_REVOLUTION_TYPE, meta, memberId)),
        update: async (id, meta) => parseRow(await a.updateEventMeta(id, meta)),
    };
}

export async function loadRecord(store, email) {
    const rows = await store.list(email);
    const { primary, duplicates } = pickPrimary(rows);
    return { primary, duplicates, rows };
}

export function publicView(primary, now = Date.now()) {
    if (!primary) return { status: "none" };
    const m = primary.meta || {};
    const out = { status: m.status || "draft", entry: m.entry || "", state: m.state || {}, consent: m.consent || null, updatedAt: m.updatedAt || "" };
    if (m.status === "confirmed") {
        out.revolution = m.revolution || null;
        out.startDate = m.startDate;
        out.targetDate = m.targetDate;
        out.customDate = !!m.customDate;
        out.confirmedAt = m.confirmedAt;
    } else {
        // Not confirmed yet: the suggested date moves with today unless they picked their own.
        const today = todayToronto(now);
        const custom = m.state && m.state.customDate && isDay(m.state.targetDate);
        out.suggestedTargetDate = custom ? m.state.targetDate : defaultTargetDate(today);
        out.today = today;
    }
    return out;
}

export async function saveDraft(store, { email, state, entry, consent, memberId, now = Date.now() }) {
    const { primary } = await loadRecord(store, email);
    if (primary && primary.meta.status === "confirmed") throw Object.assign(new Error("Your Revolution is already confirmed."), { status: 409 });
    const meta = {
        email,
        status: "draft",
        entry: entry === "existing" ? "existing" : entry === "new" ? "new" : (primary?.meta.entry || ""),
        state: sanitizeState(state),
        consent: consent === undefined ? (primary?.meta.consent || null) : consent,
        updatedAt: new Date(now).toISOString(),
    };
    if (primary) return store.update(primary.id, meta);
    return store.create(meta, memberId);
}

export async function confirmRevolution(store, { email, revolution, entry, memberId, now = Date.now() }) {
    const first = await loadRecord(store, email);
    if (first.primary && first.primary.meta.status === "confirmed") return { row: first.primary, duplicate: true };
    const startDate = todayToronto(now);
    const rev = sanitizeRevolution(revolution, { startDay: startDate });
    const targetDate = rev.customDate ? rev.targetDate : defaultTargetDate(startDate);
    rev.targetDate = targetDate;
    const iso = new Date(now).toISOString();
    const meta = {
        email,
        status: "confirmed",
        entry: entry || first.primary?.meta.entry || "",
        state: first.primary?.meta.state || {},
        consent: first.primary?.meta.consent || null,
        revolution: rev,
        startDate,
        targetDate,
        customDate: rev.customDate,
        confirmedAt: iso,
        updatedAt: iso,
        aggregate: aggregateOf(rev, startDate, targetDate),
    };
    if (first.primary) await store.update(first.primary.id, meta);
    else await store.create(meta, memberId);
    // Re-read: if a second confirm raced in, keep the oldest and retire the rest.
    const after = await loadRecord(store, email);
    for (const dup of after.duplicates) {
        try { await store.update(dup.id, { ...dup.meta, status: "superseded", updatedAt: iso }); } catch (err) { console.error("my_revolution supersede failed", err); }
    }
    return { row: after.primary, duplicate: false };
}

// Edits after confirming (Refine on the dashboard). The start date never moves. The target date changes only
// when the member picked a new one in this edit.
export async function updateConfirmed(store, { email, revolution, now = Date.now() }) {
    const { primary } = await loadRecord(store, email);
    if (!primary || primary.meta.status !== "confirmed") throw Object.assign(new Error("Nothing to update yet."), { status: 409 });
    const m = primary.meta;
    const changingDate = revolution && revolution.customDate === true && revolution.targetDate && revolution.targetDate !== m.targetDate;
    const rev = sanitizeRevolution({ ...revolution, customDate: changingDate ? true : false }, { startDay: m.startDate });
    rev.targetDate = changingDate ? rev.targetDate : m.targetDate;
    rev.customDate = changingDate ? true : !!m.customDate;
    const iso = new Date(now).toISOString();
    const meta = { ...m, revolution: rev, targetDate: rev.targetDate, customDate: rev.customDate, updatedAt: iso, aggregate: aggregateOf(rev, m.startDate, rev.targetDate) };
    return store.update(primary.id, meta);
}

// ---- history (only with permission) ----
export async function historyCounts(email) {
    const a = await import("./airtable.js");
    const safe = async (fn) => { try { return await fn(); } catch (err) { console.error("my_revolution history count failed", err?.message || err); return 0; } };
    const [gap, shifts, memories, chats] = await Promise.all([
        safe(async () => { const r = await a.getGapMethodResultByEmail(email); return r && r.fields && r.fields.divine_identity ? 1 : 0; }),
        safe(async () => (await a.getShiftsByEmail(email)).length),
        safe(async () => (await a.listActiveMemoriesByEmail(email)).length),
        safe(async () => (await a.listChatSessionsByEmail(email)).length),
    ]);
    return { gapScans: gap, shifts, memories, chats, any: gap + shifts + memories + chats > 0 };
}

export async function gatherHistory(email) {
    const a = await import("./airtable.js");
    const safe = async (fn, fb) => { try { return await fn(); } catch (err) { console.error("my_revolution history read failed", err?.message || err); return fb; } };
    const [gap, shifts, memories, chats] = await Promise.all([
        safe(() => a.getGapMethodResultByEmail(email), null),
        safe(() => a.getShiftsByEmail(email), []),
        safe(() => a.listActiveMemoriesByEmail(email), []),
        safe(() => a.listChatSessionsByEmail(email), []),
    ]);
    const f = (r) => (r && r.fields) || {};
    return {
        gap: gap && f(gap).divine_identity ? { identity: clip(f(gap).divine_identity, 80), focus: clip(f(gap).focus_area, 80), gap: clip(f(gap).refined_gap, 400) } : null,
        shifts: shifts.slice(0, 5).map((r) => ({ identity: clip(f(r).divine_identity_name, 80), focus: clip(f(r).focus_area, 80), gap: clip(f(r).gap_explanation, 300), method: clip(f(r).method_name, 40) })),
        memories: memories.slice(0, 15).map((r) => ({ type: clip(f(r).type, 30), statement: clip(f(r).statement, 240), confirmed: f(r).status === "confirmed" })),
        chats: chats.slice(0, 8).map((r) => ({ title: clip(f(r).title, 80), summary: clip(f(r).summary, 400) })),
    };
}

const FOCUS_TO_CATEGORY = [
    [/business|impact|visib|client/i, "business-impact"],
    [/money|receiv|wealth|abundan/i, "money-receiving"],
    [/gift|spirit|intuit|channel|psychic/i, "spiritual-gifts"],
    [/energy|frequen|boundar|sovereign/i, "energy-frequency"],
    [/mind|body|calm|sleep|anxi|nervous/i, "mind-body"],
];

export function themesFromText(text) {
    const t = ` ${String(text || "").toLowerCase()} `;
    const hits = [];
    for (const id of THEME_IDS) if (config.THEMES[id].words.some((w) => t.includes(w))) hits.push(id);
    return hits;
}

const toYou = (s) => String(s || "")
    .replace(/\bThey are\b/g, "You are").replace(/\bthey are\b/g, "you are")
    .replace(/\bThey're\b/g, "You're").replace(/\bThey\b/g, "You").replace(/\bthey\b/g, "you")
    .replace(/\btheir\b/g, "your").replace(/\bTheir\b/g, "Your").replace(/\bthem\b/g, "you").replace(/\bthemselves\b/g, "yourself");

// Rule-based insights (used when AI is unavailable). Possibilities, in the member's own history words.
export function fallbackInsights(history) {
    const insights = [];
    let category = null;
    const focusText = [history.gap?.focus, ...history.shifts.map((s) => s.focus)].filter(Boolean).join(" ");
    for (const [re, id] of FOCUS_TO_CATEGORY) if (re.test(focusText)) { category = id; break; }
    if (history.gap?.gap) insights.push({ text: `Your GAP Method pointed to this: ${history.gap.gap}`.slice(0, 220), themes: themesFromText(history.gap.gap) });
    for (const m of history.memories.filter((x) => x.type === "recurring_pattern" || x.type === "active_work")) {
        if (insights.length >= 3) break;
        insights.push({ text: toYou(m.statement), themes: themesFromText(m.statement) });
    }
    for (const c of history.chats) {
        if (insights.length >= 3) break;
        if (c.summary) insights.push({ text: `In a chat about "${c.title || "your week"}", this came up: ${toYou(c.summary).split(/(?<=\.)\s/)[0]}`.slice(0, 220), themes: themesFromText(c.summary) });
    }
    return { category, insights: insights.slice(0, 3), source: "rules" };
}

// ---- AI (same Anthropic plumbing and model setting as lib/memory.js); every call has a rule-based fallback ----
let _ai = null;
function ai() {
    if (!process.env.ANTHROPIC_API_KEY) return null;
    if (!_ai) _ai = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
    return _ai;
}
const MODEL = () => process.env.CLAUDE_MODEL || "claude-sonnet-5";

async function askJson(system, user, { maxTokens = 400, timeoutMs = 9000 } = {}) {
    const client = ai();
    if (!client) return null;
    try {
        const resp = await client.messages.create({ model: MODEL(), max_tokens: maxTokens, system, messages: [{ role: "user", content: user }] }, { timeout: timeoutMs, maxRetries: 0 });
        const text = resp.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
        const match = text.match(/\{[\s\S]*\}/);
        return match ? JSON.parse(match[0]) : null;
    } catch (err) {
        console.error("my_revolution AI call failed", err?.message || err);
        return null;
    }
}

const VOICE = `Voice rules: plain, warm words a third grader understands. Short sentences. Speak to one person as "you". Start from how it feels, not from spiritual terms. No jargon (no "frequency", "aspects", "guides", "multidimensional", "channeling"). Never use the word "sticky". No clever wordplay, no metaphors, no emoji, no markdown, no italics. Never mention fitness or weight. Never give numbers, percentages, promises or diagnoses.`;
const cleanLine = (s, n) => { const v = clip(String(s || "").replace(/[*_#`]/g, ""), n); return v && !BANNED.test(v) ? v : ""; };

export async function aiInsights(history) {
    const sys = `You help a member of Revolutionary Healer start their personal Revolution. With their permission you are looking back at what they already shared in the app. Suggest what they may want to work on, as possibilities they can confirm, change or leave out. Categories (use the id): ${config.CATEGORIES.map((c) => `${c.id} = ${c.name}`).join("; ")}. Theme ids: ${THEME_IDS.join(", ")}.
Return strict JSON only: {"category": one category id or null, "insights": [{"text": "one sentence, under 22 words, starting with something like 'It sounds like' or 'You've talked about'", "themes": [theme ids]}] (at most 3), "goal": "a possible goal in their words, under 14 words, first person" or null}.
Only use what is in the history. Never invent. ${VOICE}`;
    const out = await askJson(sys, `History (JSON):\n${JSON.stringify(history).slice(0, 9000)}`, { maxTokens: 500, timeoutMs: 12000 });
    if (!out) return null;
    const insights = (Array.isArray(out.insights) ? out.insights : []).slice(0, 3).map((i) => ({ text: cleanLine(i && i.text, 220), themes: (Array.isArray(i && i.themes) ? i.themes : []).filter((t) => THEME_IDS.includes(t)) })).filter((i) => i.text);
    return { category: CATEGORY_IDS.includes(out.category) ? out.category : null, insights, goal: cleanLine(out.goal, 160) || null, source: "ai" };
}

// A written answer: find what it points to and, at most once per stage, one short follow-up in their own words.
export async function aiAdapt({ prompt, text, category, wantFollowUp }) {
    const keywordThemes = themesFromText(text);
    const sys = `A member is answering a short assessment and typed their own answer. Read it and return strict JSON only: {"themes": [theme ids from: ${THEME_IDS.join(", ")}], "ack": "one short warm reflection of what they said, under 14 words, no question", "followUp": ${wantFollowUp ? `{"prompt": "one short question that goes deeper into exactly what they wrote, under 16 words", "options": ["3 or 4 short answer choices, under 7 words each"]}` : "null"}}. ${VOICE}`;
    const out = await askJson(sys, `Category: ${category || "not picked yet"}\nQuestion: ${clip(prompt, 200)}\nTheir answer: ${clip(text, 600)}`, { maxTokens: 300, timeoutMs: 8000 });
    const themes = [...new Set([...keywordThemes, ...((out && Array.isArray(out.themes) ? out.themes : []).filter((t) => THEME_IDS.includes(t)))])];
    let followUp = null;
    if (wantFollowUp && out && out.followUp && typeof out.followUp === "object") {
        const fp = cleanLine(out.followUp.prompt, 140);
        const opts = (Array.isArray(out.followUp.options) ? out.followUp.options : []).map((o) => cleanLine(o, 60)).filter(Boolean).slice(0, 4);
        if (fp && opts.length >= 2) followUp = { prompt: fp, options: opts };
    }
    return { themes, ack: out ? cleanLine(out.ack, 120) || null : null, followUp, source: out ? "ai" : "rules" };
}

export async function aiSynthesize(summary) {
    const sys = `Write the member's personal Revolution from their assessment answers. Return strict JSON only: {"name": "2 to 4 words, a title for their Revolution, no quotes", "goal": "first person, under 14 words, what they want to change, using their own words where possible", "outcome": "first person, under 22 words, what life feels like when it has changed, built from how they said they'd know"}. ${VOICE}`;
    const out = await askJson(sys, JSON.stringify(summary).slice(0, 6000), { maxTokens: 250, timeoutMs: 9000 });
    if (!out) return null;
    const res = { name: cleanLine(out.name, 40), goal: cleanLine(out.goal, 160), outcome: cleanLine(out.outcome, 220) };
    return res.name && res.goal && res.outcome ? res : null;
}
