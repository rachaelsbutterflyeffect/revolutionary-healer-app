// Airtable client + typed accessors.
// Spec ref: SPEC.md §7 (lib/airtable.js) and §8 (data model).

import Airtable from "airtable";
import crypto from "crypto";
import { sendGapMethodMagicLink } from "./email.js";
import { DIVINE_IDENTITIES } from "./divineIdentities.js";
import { testerRecordFields, isUnknownAirtableField, isTester } from "./testers.js";
import { ccmTrackingEnabled, isCcmOffer, markCcmPurchased } from "./ccm-tracking.js";
import { isFiveDayOffer, planFiveDayPass } from "./fiveDayPass.js";

// `base` is called as a function (base(TableName)) everywhere in this file
// and in app/api/webhooks/route.ts. Lazily instantiate the real Airtable
// client on first actual use instead of at import time (fix, Aug 12): Next.js
// imports API route modules during "next build" to collect page data, which
// was executing this top-level `new Airtable(...)` and crashing the whole
// Vercel build with "Error: An API key is required to connect to Airtable"
// -- even though no request had reached the route yet, simply because
// AIRTABLE_API_KEY isn't set in Vercel's Environment Variables (Rachael
// still needs to add the real key there; see SPEC.md §9).
let _base;
function getBase() {
    if (!_base) {
        _base = new Airtable({ apiKey: process.env.AIRTABLE_API_KEY }).base(
            process.env.AIRTABLE_BASE_ID
            );
    }
    return _base;
}

const base = (...args) => getBase()(...args);

// Optional tester checkbox. Omitted entirely unless TESTER_RECORD_FIELD=is_test,
// and dropped if that column is not on the base yet, so a save never fails
// because the live base has not been changed.
async function writeRow(op, table, id, fields, email) {
    const extra = testerRecordFields(email);
    let payload = Object.keys(extra).length ? { ...fields, ...extra } : { ...fields };
    try {
        if (op === "create") return await base(table).create(payload);
        return await base(table).update(id, payload);
    } catch (err) {
        if (payload.is_test && (isUnknownAirtableField(err, "is_test") || err.error === "UNKNOWN_FIELD_NAME")) {
            console.warn(`${op} ${table}: is_test field missing; saved without the tester flag`);
            const { is_test, ...rest } = payload;
            if (op === "create") return base(table).create(rest);
            return base(table).update(id, rest);
        }
        throw err;
    }
}


export const Tables = {
    Members: "Members",
    Chats: "Chats",
    FocusAreas: "FocusAreas",
    Transcripts: "Transcripts",
    Healings: "Healings",
    Practices: "Practices",
    Events: "Events",
    GapMethodResults: "GapMethodResults",
    Shifts: "Shifts",
    ActivationCompletions: "ActivationCompletions",
    Favorites: "Favorites",
    ChatSessions: "ChatSessions",
    ChatMessages: "ChatMessages",
    MemberMemories: "MemberMemories",
    WebhookEvents: "WebhookEvents",
};

export function normalizeEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : email;
}

export async function findOneByField(table, field, value) {
    const records = await base(table)
    .select({
        filterByFormula: `{${field}} = "${value}"`,
        maxRecords: 1,
    })
    .firstPage();
    return records[0] ?? null;
}

// Owner panel (read-only): every Members row's email and access flags.
export async function listMembersForOwner() {
    const out = [];
    await base(Tables.Members).select({ fields: ["email", "member_active", "tier_active"], pageSize: 100 }).eachPage((records, next) => {
        for (const r of records) {
            const email = normalizeEmail(String(r.fields.email || ""));
            if (email) out.push({ id: r.id, email, memberActive: r.fields.member_active === true, tierActive: r.fields.tier_active === true });
        }
        next();
    });
    return out;
}

export async function getMemberByEmail(email) {
    return findOneByField(Tables.Members, "email", email);
}

export async function getChatsByEmail(email) {
    return findOneByField(Tables.Chats, "email", email);
}

export async function upsertChats(email, convos) {
    const existing = await getChatsByEmail(email);
    const fields = { convos: JSON.stringify(convos), updated: new Date().toISOString() };
    if (existing) {
        return writeRow("update", Tables.Chats, existing.id, fields, email);
    }
    return writeRow("create", Tables.Chats, null, { email, ...fields }, email);
}

export async function listActiveFocusAreas() {
    const records = await base(Tables.FocusAreas)
    .select({ filterByFormula: "{active} = 1", sort: [{ field: "display_order", direction: "asc" }] })
    .all();
    return records.map((r) => r.fields);
}

export async function logEvent(type, meta, memberRecordId) {
    return base(Tables.Events).create({
        type,
        meta: typeof meta === "string" ? meta : JSON.stringify(meta ?? {}),
        created_at: new Date().toISOString(),
        ...(memberRecordId ? { member: [memberRecordId] } : {}),
    });
}

// Events rows of one type whose meta JSON carries this email (same lookup as code_pull). Oldest first.
// Used by My Revolution (type "my_revolution"): existing table, no schema change.
export async function listEventsForEmail(type, email) {
    const normalized = normalizeEmail(email);
    if (!normalized || /["'\\]/.test(normalized) || !/^[a-z0-9_]{1,40}$/.test(String(type || ""))) return [];
    return base(Tables.Events)
    .select({
        filterByFormula: `AND({type} = "${type}", FIND('"email":"${normalized}"', {meta}) > 0)`,
        sort: [{ field: "created_at", direction: "asc" }],
    })
    .all();
}

export async function updateEventMeta(recordId, meta) {
    return base(Tables.Events).update(recordId, { meta: typeof meta === "string" ? meta : JSON.stringify(meta ?? {}) });
}

// Code Upgrade pulls saved by /api/code-pulls (Events type "code_pull", meta JSON carries the email). Read-only.
export async function listCodePullEvents(email) {
    const normalized = normalizeEmail(email);
    if (!normalized || /["'\\]/.test(normalized)) return [];
    return base(Tables.Events)
    .select({
        filterByFormula: `AND({type} = "code_pull", FIND('"email":"${normalized}"', {meta}) > 0)`,
        sort: [{ field: "created_at", direction: "desc" }],
    })
    .all();
}

export async function getGapMethodResultByEmail(email) {
    return findOneByField(Tables.GapMethodResults, "email", normalizeEmail(email));
}

export async function upsertGapMethodResultOnPurchase({ email, offerId, firstName }) {
    const normalized = normalizeEmail(email);
    const existing = await getGapMethodResultByEmail(normalized);
    const sessionToken = crypto.randomBytes(24).toString("hex");
    const fields = {
        email: normalized,
        purchase_offer_id: offerId ?? "",
        purchased_at: new Date().toISOString(),
        source: "kajabi_webhook",
        session_token: sessionToken,
        token_used: false,
    };
    if (firstName) fields.first_name = firstName;
    if (!existing || (existing.fields.status !== "diagnostic_complete" && existing.fields.status !== "linked_to_member")) {
        fields.status = "awaiting_diagnostic";
    }
    if (existing) {
        await writeRow("update", Tables.GapMethodResults, existing.id, fields, normalized);
    } else {
        await writeRow("create", Tables.GapMethodResults, null, { ...fields, status: "awaiting_diagnostic" }, normalized);
    }
    return { email: normalized, sessionToken };
}

export async function getGapMethodResultByToken(token) {
    if (!token) return null;
    return findOneByField(Tables.GapMethodResults, "session_token", token);
}

export async function markGapMethodTokenUsed(recordId) {
    return base(Tables.GapMethodResults).update(recordId, { token_used: true });
}

export async function saveGapMethodDiagnostic({
    email,
    divineIdentity,
    primaryFrequency,
    focusArea,
    refinedGap,
    step1Answers,
    step2Summary,
    recommendedActivation,
    activationWhy,
}) {
    const normalized = normalizeEmail(email);
    const existing = await getGapMethodResultByEmail(normalized);
    const fields = {
        email: normalized,
        divine_identity: divineIdentity ?? "",
        primary_frequency: primaryFrequency ?? "",
        focus_area: focusArea ?? "",
        refined_gap: refinedGap ?? "",
        step1_answers: typeof step1Answers === "string" ? step1Answers : JSON.stringify(step1Answers ?? {}),
        step2_summary: typeof step2Summary === "string" ? step2Summary : JSON.stringify(step2Summary ?? {}),
        recommended_activation: recommendedActivation ?? "",
        activation_why: activationWhy ?? "",
        diagnostic_completed_at: new Date().toISOString(),
        status: "diagnostic_complete",
    };
    const saved = existing
        ? await writeRow("update", Tables.GapMethodResults, existing.id, fields, normalized)
        : await writeRow("create", Tables.GapMethodResults, null, { ...fields, source: "diagnostic_save" }, normalized);
    const member = await getMemberByEmail(normalized);
    if (member) {
        await linkGapMethodResultToMember(normalized, member.id);
    }
    return saved;
}

export async function linkGapMethodResultToMember(email, memberRecordId) {
    const normalized = normalizeEmail(email);
    const existing = await getGapMethodResultByEmail(normalized);
    if (!existing) return null;
    const updated = await writeRow("update", Tables.GapMethodResults, existing.id, {
        linked_member: [memberRecordId],
        linked_at: new Date().toISOString(),
        status: "linked_to_member",
    }, normalized);
    if (existing.fields.divine_identity && !existing.fields.shift_created) {
        await createGapMethodShift(existing, memberRecordId);
    }
    return updated;
}

export async function createGapMethodShift(gapMethodResultRecord, memberRecordId) {
    const f = gapMethodResultRecord.fields;
    const identity = DIVINE_IDENTITIES.find((d) => d.displayName === f.divine_identity);
    const now = new Date().toISOString();
    await writeRow("create", Tables.Shifts, null, {
        member_email: f.email,
        member: [memberRecordId],
        gap_method_result: [gapMethodResultRecord.id],
        method_name: "GAP Method",
        divine_identity_slug: identity?.slug ?? "",
        divine_identity_name: f.divine_identity ?? "",
        current_frequency: f.primary_frequency ?? "",
        focus_area: f.focus_area ?? "",
        gap_explanation: f.refined_gap ?? "",
        what_we_noticed: f.activation_why ?? "",
        recommended_activation: f.recommended_activation ?? "",
        progress_status: "shifting",
        ready_for_embodied: false,
        created_at: now,
        updated_at: now,
    }, f.email);
    await base(Tables.GapMethodResults).update(gapMethodResultRecord.id, { shift_created: true });
}

export async function getShiftsByEmail(email) {
    const normalized = normalizeEmail(email);
    const records = await base(Tables.Shifts)
    .select({
        filterByFormula: `{member_email} = "${normalized}"`,
        sort: [{ field: "created_at", direction: "desc" }],
    })
    .all();
    return records;
}

export async function createShiftFromChat({
    email,
    memberRecordId,
    chatId,
    methodName = "Revolutionary Healer AI Chat",
    divineIdentitySlug = "",
    divineIdentityName = "",
    currentFrequency = "",
    focusArea = "",
    gapExplanation = "",
    whatWeNoticed = "",
    recommendedActivation = "",
    todaysFocus = "",
}) {
    const normalized = normalizeEmail(email);
    const now = new Date().toISOString();
    const fields = {
        member_email: normalized,
        ...(memberRecordId ? { member: [memberRecordId] } : {}),
        method_name: methodName,
        divine_identity_slug: divineIdentitySlug,
        divine_identity_name: divineIdentityName,
        current_frequency: currentFrequency,
        focus_area: focusArea,
        gap_explanation: gapExplanation,
        what_we_noticed: whatWeNoticed,
        recommended_activation: recommendedActivation,
        progress_status: "shifting",
        ready_for_embodied: false,
        created_at: now,
        updated_at: now,
    };
    // GAP reading restructure (Oct 8 2026, TEST preview): optional Today's
    // Focus text from the deep reading, written ONLY when present. If the
    // Shifts table doesn't have the todays_focus field yet (e.g. the live
    // base before Rachael adds it), the Shift is saved exactly as before
    // without it -- the save itself must never fail because of this field.
    const flagged = { ...fields, ...testerRecordFields(normalized) };
    const createShiftRow = async (payload) => {
        try {
            return await base(Tables.Shifts).create(payload);
        } catch (err) {
            if (payload.is_test && (isUnknownAirtableField(err, "is_test") || (err.error === "UNKNOWN_FIELD_NAME" && !isUnknownAirtableField(err, "todays_focus")))) {
                console.warn("createShiftFromChat: is_test field missing on Shifts; saved without it");
                const { is_test, ...rest } = payload;
                return createShiftRow(rest);
            }
            if (payload.todays_focus && (isUnknownAirtableField(err, "todays_focus") || err.error === "UNKNOWN_FIELD_NAME")) {
                console.warn("createShiftFromChat: todays_focus field missing on Shifts; saved without it");
                const { todays_focus, ...rest } = payload;
                return createShiftRow(rest);
            }
            throw err;
        }
    };
    let created = await createShiftRow(todaysFocus ? { ...flagged, todays_focus: todaysFocus } : flagged);
    if (chatId) {
        try {
            await base(Tables.ChatSessions).update(chatId, { linked_shift_id: created.id });
        } catch (err) {
            console.error("Failed to link chat session to new chat-created Shift", err);
        }
    }
    return created;
}

export async function logActivationCompleted(email, activationSlug) {
    const normalized = normalizeEmail(email);
    return writeRow("create", Tables.ActivationCompletions, null, {
        member_email: normalized,
        activation_slug: activationSlug,
        completed_at: new Date().toISOString(),
    }, normalized);
}

export async function getCompletedActivationSlugsByEmail(email) {
    const normalized = normalizeEmail(email);
    const records = await base(Tables.ActivationCompletions)
    .select({
        filterByFormula: `{member_email} = "${normalized}"`,
        sort: [{ field: "completed_at", direction: "desc" }],
    })
    .all();
    const slugs = records.map((r) => r.fields.activation_slug).filter(Boolean);
    return Array.from(new Set(slugs));
}

// Sept 29 (Rachael's deep-audit P0 -- favorites never persisted, only a
// visual heart-class toggle with no backend at all). Mirrors the
// ActivationCompletions pattern above.
export async function addFavoriteActivation(email, activationSlug) {
    const normalized = normalizeEmail(email);
    return writeRow("create", Tables.Favorites, null, {
        member_email: normalized,
        activation_slug: activationSlug,
        favorited_at: new Date().toISOString(),
    }, normalized);
}

export async function removeFavoriteActivation(email, activationSlug) {
    const normalized = normalizeEmail(email);
    const records = await base(Tables.Favorites)
    .select({
        filterByFormula: `AND({member_email} = "${normalized}", {activation_slug} = "${activationSlug}")`,
    })
    .all();
    if (records.length) {
        await base(Tables.Favorites).destroy(records.map((r) => r.id));
    }
}

export async function getFavoriteActivationSlugsByEmail(email) {
    const normalized = normalizeEmail(email);
    const records = await base(Tables.Favorites)
    .select({
        filterByFormula: `{member_email} = "${normalized}"`,
    })
    .all();
    // Newest first (most recently favorited first). Use favorited_at, falling
    // back to the Airtable record createdTime when the field is empty.
    const ts = (r) => {
        const t = Date.parse(r.fields.favorited_at || r._rawJson?.createdTime || "");
        return isNaN(t) ? 0 : t;
    };
    const sorted = records.slice().sort((a, b) => ts(b) - ts(a));
    const slugs = sorted.map((r) => r.fields.activation_slug).filter(Boolean);
    return Array.from(new Set(slugs));
}

export async function getShiftById(shiftId) {
    if (!shiftId) return null;
    try {
        return await base(Tables.Shifts).find(shiftId);
    } catch (err) {
        return null;
    }
}

export async function updateShiftFields(shiftId, fields) {
    return base(Tables.Shifts).update(shiftId, {
        ...fields,
        updated_at: new Date().toISOString(),
    });
}

// Hard-delete a Shift record (QA fix, Sep 2026: "My Revolution" Shift detail
// view had no delete/archive option). The Shifts table's progress_status
// singleSelect only has "shifting"/"embodied" options -- no "archived" --
// so this deletes the record outright rather than flipping a status field.
// Ownership (member_email match) is verified by the caller before this runs.
export async function deleteShift(shiftId) {
    return base(Tables.Shifts).destroy(shiftId);
}

export async function setMemberPassword(recordId, passwordHash) {
    return base(Tables.Members).update(recordId, {
        password_hash: passwordHash,
        reset_token: "",
        reset_token_expires_at: null,
    });
}

export async function createMemberResetToken(recordId, token, expiresAtISO) {
    return base(Tables.Members).update(recordId, {
        reset_token: token,
        reset_token_expires_at: expiresAtISO,
    });
}

export async function getMemberByResetToken(token) {
    if (!token) return null;
    return findOneByField(Tables.Members, "reset_token", token);
}

export async function clearMemberResetToken(recordId) {
    return base(Tables.Members).update(recordId, {
        reset_token: "",
        reset_token_expires_at: null,
    });
}

export async function createChatSession({ email, title = "New Chat", focusAreaSlug = "general" }) {
    const now = new Date().toISOString();
    const normalized = normalizeEmail(email);
    const record = await writeRow("create", Tables.ChatSessions, null, {
        title,
        member_email: normalized,
        created_at: now,
        updated_at: now,
        last_message_at: now,
        archived: false,
        title_is_auto: true,
        focus_area_slug: focusAreaSlug,
    }, normalized);
    return record;
}

export async function getChatSessionById(chatId) {
    if (!chatId) return null;
    try {
        return await base(Tables.ChatSessions).find(chatId);
    } catch (err) {
        return null;
    }
}

export async function listChatSessionsByEmail(email, { includeArchived = false } = {}) {
    const normalized = normalizeEmail(email);
    const formula = includeArchived
        ? `{member_email} = "${normalized}"`
        : `AND({member_email} = "${normalized}", {archived} != 1)`;
    const records = await base(Tables.ChatSessions)
    .select({ filterByFormula: formula, sort: [{ field: "last_message_at", direction: "desc" }] })
    .all();
    return records;
}

// Chat history speed (Oct 15 2026): the drawer and the conversation view only
// need a handful of columns, so ask Airtable for just those (smaller pages,
// faster responses). If a column is ever missing on a base, Airtable rejects
// the whole request, so fall back to the full-row read rather than failing.
const CHAT_SESSION_VIEW_FIELDS = ["title", "created_at", "updated_at", "last_message_at", "archived", "focus_area_slug"];
const CHAT_MESSAGE_VIEW_FIELDS = ["role", "message_text", "created_at", "activation_recommended"];

async function selectWithFieldsFallback(table, params, fields, mode) {
    const run = (p) => (mode === "first" ? base(table).select(p).firstPage() : base(table).select(p).all());
    try {
        return await run({ ...params, fields });
    } catch (err) {
        if (err && (err.error === "UNKNOWN_FIELD_NAME" || /unknown field/i.test(String(err.message || "")))) {
            console.warn(`select ${table}: a view field is missing; reading full rows instead`);
            return run(params);
        }
        throw err;
    }
}

// Same filter + order as listChatSessionsByEmail, limited to the drawer's
// columns. With `limit`, returns at most that many (newest activity first)
// plus whether more exist.
export async function listChatSessionsForView(email, { includeArchived = false, limit = 0 } = {}) {
    const normalized = normalizeEmail(email);
    const formula = includeArchived
        ? `{member_email} = "${normalized}"`
        : `AND({member_email} = "${normalized}", {archived} != 1)`;
    const params = { filterByFormula: formula, sort: [{ field: "last_message_at", direction: "desc" }] };
    if (limit > 0) {
        const records = await selectWithFieldsFallback(
            Tables.ChatSessions, { ...params, pageSize: Math.min(100, limit + 1), maxRecords: limit + 1 }, CHAT_SESSION_VIEW_FIELDS, "first"
        );
        return { records: records.slice(0, limit), hasMore: records.length > limit };
    }
    const records = await selectWithFieldsFallback(Tables.ChatSessions, params, CHAT_SESSION_VIEW_FIELDS, "all");
    return { records, hasMore: false };
}

// Messages of one chat for the conversation view, oldest first. With
// `limit`, only the newest `limit` messages are read (newest-first query,
// then reversed) plus whether older ones exist.
export async function listChatMessagesForView(chatId, { limit = 0 } = {}) {
    if (!chatId) return { records: [], hasMore: false };
    const filterByFormula = `{chat_session_id} = "${chatId}"`;
    if (limit > 0) {
        const records = await selectWithFieldsFallback(
            Tables.ChatMessages,
            { filterByFormula, sort: [{ field: "created_at", direction: "desc" }], pageSize: Math.min(100, limit + 1), maxRecords: limit + 1 },
            CHAT_MESSAGE_VIEW_FIELDS, "first"
        );
        return { records: records.slice(0, limit).reverse(), hasMore: records.length > limit };
    }
    const records = await selectWithFieldsFallback(
        Tables.ChatMessages, { filterByFormula, sort: [{ field: "created_at", direction: "asc" }] }, CHAT_MESSAGE_VIEW_FIELDS, "all"
    );
    return { records, hasMore: false };
}

export async function updateChatSession(chatId, fields) {
    return base(Tables.ChatSessions).update(chatId, fields);
}

export async function renameChatSession(chatId, title) {
    return base(Tables.ChatSessions).update(chatId, { title, title_is_auto: false });
}

export async function archiveChatSession(chatId, archived = true) {
    return base(Tables.ChatSessions).update(chatId, { archived });
}

export async function deleteChatSession(chatId) {
    const messages = await listMessagesByChatId(chatId);
    const ids = messages.map((m) => m.id);
    for (let i = 0; i < ids.length; i += 50) {
        const batch = ids.slice(i, i + 50);
        if (batch.length) await base(Tables.ChatMessages).destroy(batch);
    }
    return base(Tables.ChatSessions).destroy(chatId);
}

export async function createMessage({ chatId, email, role, text, activationRecommended = "" }) {
    const normalized = normalizeEmail(email);
    const record = await writeRow("create", Tables.ChatMessages, null, {
        chat_session_id: chatId,
        member_email: normalized,
        role,
        message_text: text,
        created_at: new Date().toISOString(),
        activation_recommended: activationRecommended,
    }, normalized);
    return record;
}

export async function listMessagesByChatId(chatId, options = {}) {
    const limit = options.limit;
    if (!chatId) return [];
    const records = await base(Tables.ChatMessages)
    .select({
        filterByFormula: `{chat_session_id} = "${chatId}"`,
        sort: [{ field: "created_at", direction: "asc" }],
    })
    .all();
    if (limit && records.length > limit) {
        return records.slice(records.length - limit);
    }
    return records;
}

export async function createMemory({ email, type, topic, statement, status = "hypothesis", sourceChatId = "" }) {
    const now = new Date().toISOString();
    const normalized = normalizeEmail(email);
    return writeRow("create", Tables.MemberMemories, null, {
        member_email: normalized,
        type,
        topic,
        statement,
        status,
        source_chat_id: sourceChatId,
        created_at: now,
        updated_at: now,
        active: true,
    }, normalized);
}

export async function updateMemory(memoryId, fields) {
    return base(Tables.MemberMemories).update(memoryId, {
        ...fields,
        updated_at: new Date().toISOString(),
    });
}

export async function listActiveMemoriesByEmail(email) {
    const normalized = normalizeEmail(email);
    const records = await base(Tables.MemberMemories)
    .select({
        filterByFormula: `AND({member_email} = "${normalized}", {active} = 1)`,
        sort: [{ field: "updated_at", direction: "desc" }],
    })
    .all();
    return records;
}

function offerList(env, name, fallback = "") {
    return String((env && env[name]) ?? fallback).split(",").map((id) => id.trim()).filter(Boolean);
}

// Purchases that grant Revolutionary Healer app access. MEMBER_OFFER_IDS and
// TIER_OFFER_IDS are not consulted: an id has to be in this map.
// member sets member_active, tier sets tier_active. Founding Beta and The
// Living Room grant member_active only; nothing here writes beta_member_started_at.
// grantOnly: a cancellation does not clear the flag.
// newRowOnly: a payment sets member_active only when this email has no Members
// row yet. A later payment, including a Living Room renewal, does not turn a
// revoked member back on.
export const RH_PURCHASE_ACCESS = {
    "2151330620": { member: true, tier: true }, // RH Monthly $30
    "2151318870": { member: true, tier: true }, // RH Annual $297
    "2151432967": { member: true, tier: true }, // $9 trial, then $30/month
    "2151324817": { member: true, tier: false, grantOnly: true }, // Founding Beta $79
    "2151275009": { member: true, tier: false, grantOnly: true, newRowOnly: true }, // The Living Room, $111/month
};

// Shifting into 2027 $30/month offer (Dec 2026). Its Kajabi offer id does not
// exist until the offer is created, so it is read from the env var
// SHIFTING_2027_OFFER_IDS (comma separated) instead of being hard-coded. A listed
// id behaves exactly like RH Monthly $30: member_active and tier_active on a
// payment, off on a cancellation or refund event. Unset or empty adds nothing.
export function shifting2027OfferIds(env = process.env) {
    return offerList(env, "SHIFTING_2027_OFFER_IDS");
}

export function purchaseAccessSpec(offerId, env = process.env) {
    const id = String(offerId ?? "");
    if (RH_PURCHASE_ACCESS[id]) return RH_PURCHASE_ACCESS[id];
    if (id && shifting2027OfferIds(env).includes(id)) return { member: true, tier: true };
    return undefined;
}

function purchaseAccessFields(offerId, isCancellation, env = process.env) {
    const spec = purchaseAccessSpec(offerId, env);
    if (!spec || (isCancellation && spec.grantOnly)) return { spec: null, fields: {} };
    const fields = {};
    if (spec.member) fields.member_active = !isCancellation;
    if (spec.tier) fields.tier_active = !isCancellation;
    return { spec, fields };
}

export async function getWebhookEventByPurchaseId(purchaseId) {
    return findOneByField(Tables.WebhookEvents, "purchase_id", purchaseId);
}

export async function createWebhookEvent({
    purchaseId,
    email,
    offerId,
    eventType,
    outcome,
    attemptCount = 1,
    errorMessage = "",
    memberRecordId = "",
    rawPayload = "",
}) {
    const now = new Date().toISOString();
    const fields = {
        purchase_id: purchaseId,
        email: email ?? "",
        offer_id: offerId ?? "",
        event_type: eventType ?? "",
        outcome,
        attempt_count: attemptCount,
        error_message: errorMessage,
        member_record_id: memberRecordId,
        raw_payload: rawPayload,
        received_at: now,
        last_attempt_at: now,
    };
    if (outcome === "failed") {
        fields.next_retry_at = new Date(Date.now() + 5 * 60 * 1000).toISOString();
    }
    return base(Tables.WebhookEvents).create(fields, { typecast: true }); // typecast: lets the new ignored_offer / ccm_purchased outcomes save
}

export async function updateWebhookEvent(recordId, fields) {
    return base(Tables.WebhookEvents).update(recordId, {
        ...fields,
        last_attempt_at: new Date().toISOString(),
    }, { typecast: true });
}

export async function listWebhookEventsDueForRetry() {
    return base(Tables.WebhookEvents)
    .select({
        filterByFormula: `AND({outcome} = "failed", {attempt_count} < 3, IS_BEFORE({next_retry_at}, NOW()))`,
    })
    .all();
}

// Offer ids already on record for this email. WebhookEvents is the purchase
// log. GapMethodResults.purchase_offer_id is the other stored purchase.
// ok false means the lookup failed or the email is not safe to query: callers
// hide the five-day upgrade line.
export async function listPurchaseOfferIdsByEmail(email) {
    const normalized = normalizeEmail(email);
    const empty = { ok: false, webhookOfferIds: [], otherOfferIds: [] };
    if (!normalized || /["'\\]/.test(normalized)) return empty;
    const webhookOfferIds = [];
    try {
        const selectOffers = (formula) => base(Tables.WebhookEvents).select({
            filterByFormula: formula,
            fields: ["offer_id"],
        }).all();
        let events;
        try {
            events = await selectOffers(`LOWER({email}&"")="${normalized}"`);
        } catch (err) {
            console.error("listPurchaseOfferIdsByEmail retrying exact email", err?.message || err);
            events = await selectOffers(`{email}="${normalized}"`);
        }
        for (const row of events) webhookOfferIds.push(row?.fields?.offer_id ?? "");
    } catch (err) {
        console.error("listPurchaseOfferIdsByEmail webhooks failed", err?.message || err);
        return empty;
    }
    const otherOfferIds = [];
    try {
        const gap = await getGapMethodResultByEmail(normalized);
        const gapOffer = gap?.fields?.purchase_offer_id;
        if (gapOffer != null && String(gapOffer).trim()) otherOfferIds.push(gapOffer);
    } catch (err) {
        console.error("listPurchaseOfferIdsByEmail gap failed", err?.message || err);
        return { ok: false, webhookOfferIds, otherOfferIds: [] };
    }
    return { ok: true, webhookOfferIds, otherOfferIds };
}

export async function processKajabiPurchase(input = {}) {
    const { email, firstName, offerId, eventType, purchasedAt = "", purchaseId = "", env = process.env, store = undefined } = input;
    const normalizedEmail = normalizeEmail(email);
    const db = store || { getMemberByEmail, writeRow };
    const when = purchasedAt ? new Date(purchasedAt) : (input.now ? new Date(input.now) : new Date());
    const gapIds = offerList(env, "GAP_METHOD_OFFER_IDS", "2151330100");
    const isGapMethodOffer = !!offerId && gapIds.includes(String(offerId));
    if (isFiveDayOffer(offerId, env)) {
        if (!purchaseId) return { memberRecordId: "", outcome: "missing_transaction_id", sendEmail: false };
        const existing = await db.getMemberByEmail(normalizedEmail);
        const plan = planFiveDayPass({
            existingFields: existing?.fields,
            eventType,
            now: when,
            purchasedAt: when.toISOString(),
            purchaseId,
        });
        if (!existing) {
            if (!Object.keys(plan.patch).length) return { memberRecordId: "", outcome: plan.outcome || "already_existed", sendEmail: false };
            const created = await db.writeRow("create", Tables.Members, null, {
                email: normalizedEmail,
                member_active: false,
                ...plan.patch,
            }, normalizedEmail);
            return { memberRecordId: created.id, outcome: "created", sendEmail: false };
        }
        if (Object.keys(plan.patch).length) {
            await db.writeRow("update", Tables.Members, existing.id, plan.patch, normalizedEmail);
        }
        return { memberRecordId: existing.id, outcome: "already_existed", sendEmail: false };
    }
    if (!offerId) {
        return { memberRecordId: "", outcome: "ignored_offer", sendEmail: false };
    }
    const isCancellation = eventType === "cancellation" || eventType === "refund";
    const { spec: access, fields } = purchaseAccessFields(offerId, isCancellation, env);
    const isMemberOffer = !!(access && access.member && fields.member_active !== undefined);
    const isTierOffer = !!(access && access.tier && fields.tier_active !== undefined);

    // Clear Channel Method offers never write a Revolutionary Healer Members
    // row. App access is only the offers in RH_PURCHASE_ACCESS. Any other
    // first purchase does not create a member_active row. Offer 2151496665
    // is handled above and never reaches this write.
    if (offerId && isCcmOffer(offerId) && !isMemberOffer && !isTierOffer && !isGapMethodOffer) {
        if (!isCancellation && ccmTrackingEnabled()) {
            try {
                await markCcmPurchased(normalizedEmail, { offerId, isTest: isTester(normalizedEmail) });
                return { memberRecordId: "", outcome: "ccm_purchased" };
            } catch (err) {
                console.error("markCcmPurchased failed", err?.message);
                throw err; // retried by the webhook cron; still never a Members row
            }
        }
        return { memberRecordId: "", outcome: "ignored_offer" };
    }

    const existing = await db.getMemberByEmail(normalizedEmail);
    // Living Room is recurring. A payment grants member_active only by creating
    // the row. An existing row, including one Rachael set back to false, is left
    // as it is and logged already_existed.
    const grantFields = existing && access && access.newRowOnly ? {} : fields;

    let memberRecordId = "";
    let outcome = "ignored_offer";
    if (existing) {
        if (Object.keys(grantFields).length) {
            await db.writeRow("update", Tables.Members, existing.id, grantFields, normalizedEmail);
        }
        memberRecordId = existing.id;
        outcome = "already_existed";
    } else if (Object.keys(grantFields).length) {
        const created = await db.writeRow("create", Tables.Members, null, { email: normalizedEmail, ...grantFields }, normalizedEmail);
        memberRecordId = created.id;
        outcome = "created";
    }

    if (!store && isGapMethodOffer && !isCancellation) {
        const { sessionToken } = await upsertGapMethodResultOnPurchase({ email: normalizedEmail, offerId, firstName });
        sendGapMethodMagicLink({ email: normalizedEmail, firstName, sessionToken }).catch((err) => {
            console.error("sendGapMethodMagicLink failed", err);
        });
    }

    const grantedMember = grantFields.member_active === true;
    const grantedTier = grantFields.tier_active === true;
    if (!store && (grantedMember || grantedTier) && !isCancellation) {
        await linkGapMethodResultToMember(normalizedEmail, memberRecordId);
    }

    return { memberRecordId, outcome };
}

export default base;
