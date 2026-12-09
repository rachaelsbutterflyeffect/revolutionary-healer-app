// Owner-only sign-out (Dec 9 2026). Revokes a member's server sessions with the same
// revokeEmail the password reset uses. It never changes a password and never sends email.
// The member's browser is sent to the sign-in page on its next session check.
import crypto from "crypto";
import { stampActivity, validateActivityEvent } from "./activity.js";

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

// Usage tracker row (Events, type "activity", event "owner_signout").
export function ownerSignOutActivity({ mode, target = "", sessionsRevoked = 0, members = 1, ownerEmail, now = Date.now() }) {
    const parsed = validateActivityEvent({
        eventId: crypto.randomUUID(), deviceId: crypto.randomUUID(), event: "owner_signout",
        mode, target, sessionsRevoked, members,
    });
    if (parsed.error) throw new Error(parsed.error);
    return stampActivity(parsed.value, { now, email: ownerEmail, verified: true });
}
