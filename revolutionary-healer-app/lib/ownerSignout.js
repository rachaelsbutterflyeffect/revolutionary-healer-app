// Owner-only sign-out (Dec 9 2026). Revokes a member's server sessions with the same
// revokeEmail the password reset uses. It never changes a password and never sends email.
// The member's browser is sent to the sign-in page on its next session check.
import crypto from "crypto";
import { OWNER_EMAIL, stampActivity, validateActivityEvent } from "./activity.js";

const EMAIL = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/;

export function normalizeSignOutEmail(email) {
    const normalized = String(email || "").trim().toLowerCase();
    return EMAIL.test(normalized) ? normalized : "";
}

export async function signOutMember({ email, store, now = Date.now() }) {
    const normalized = normalizeSignOutEmail(email);
    if (!normalized) return { ok: false, code: "bad_email" };
    const revoked = Number(await store.revokeEmail(normalized, now)) || 0;
    return { ok: true, email: normalized, sessionsRevoked: revoked };
}

// Same revokeEmail, one member at a time. The owner is skipped so the panel stays signed in.
export async function signOutAllMembers({ emails, store, now = Date.now(), skip = [OWNER_EMAIL] }) {
    const skipped = new Set(skip.map((e) => String(e).toLowerCase()));
    const seen = new Set();
    const results = [];
    for (const raw of emails || []) {
        const email = normalizeSignOutEmail(raw);
        if (!email || seen.has(email) || skipped.has(email)) continue;
        seen.add(email);
        try {
            const r = await signOutMember({ email, store, now });
            results.push({ email, sessionsRevoked: r.sessionsRevoked || 0 });
        } catch (err) {
            results.push({ email, error: true });
        }
    }
    return {
        members: results.length,
        membersSignedOut: results.filter((r) => r.sessionsRevoked > 0).length,
        sessionsRevoked: results.reduce((n, r) => n + (r.sessionsRevoked || 0), 0),
        failed: results.filter((r) => r.error).map((r) => r.email),
        results,
    };
}

// Usage tracker row (Events, type "activity", event "owner_signout").
export function ownerSignOutActivity({ mode, target = "", sessionsRevoked = 0, members = 1, ownerEmail, now = Date.now() }) {
    const parsed = validateActivityEvent({
        eventId: crypto.randomUUID(), deviceId: crypto.randomUUID(), event: "owner_signout",
        mode, target, sessionsRevoked, members,
    });
    if (parsed.error) throw new Error(parsed.error);
    return stampActivity(parsed.value, { now, email: ownerEmail, verified: true });
}
