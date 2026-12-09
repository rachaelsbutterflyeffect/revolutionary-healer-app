// POST /api/owner/signout-all { confirm: "SIGN OUT ALL MEMBERS" } (owner only).
// Runs the same revokeEmail for every Members row, one at a time, and skips the owner.
// No password changes, no email. Returns counts and logs one owner_signout (bulk) event.
import { NextRequest, NextResponse } from "next/server";
import { createAirtableActivityStore } from "@/lib/activityStore";
import { listMembersForOwner } from "@/lib/airtable";
import { requireOwner } from "@/lib/ownerAuth";
import { ownerSignOutActivity, signOutAllMembers } from "@/lib/ownerSignout";

export const dynamic = "force-dynamic";
export const maxDuration = 300;
const BULK_CONFIRM = "SIGN OUT ALL MEMBERS";

export async function POST(req: NextRequest) {
    const owner = await requireOwner(req);
    if (!owner.ok) return owner.response;
    let body: any = {};
    try { body = await req.json(); } catch { body = {}; }
    if (body.confirm !== BULK_CONFIRM) {
        return owner.finish(NextResponse.json({ ok: false, error: `Type ${BULK_CONFIRM} to confirm.` }, { status: 400 }));
    }
    let result;
    try {
        const members = await listMembersForOwner();
        result = await signOutAllMembers({ emails: members.map((m: any) => m.email), store: owner.sessions, now: Date.now(), skip: [owner.email] });
    } catch (err) {
        console.error("owner bulk sign-out failed", err);
        return owner.finish(NextResponse.json({ ok: false, error: "Bulk sign-out did not finish. Some members may already be signed out; run it again." }, { status: 503 }));
    }
    try {
        await createAirtableActivityStore().create(ownerSignOutActivity({
            mode: "bulk", sessionsRevoked: result.sessionsRevoked, members: result.members, ownerEmail: owner.email,
        }));
    } catch (err) { console.error("owner bulk sign-out tracker was not stored", err); }
    return owner.finish(NextResponse.json({
        ok: result.failed.length === 0,
        members: result.members,
        membersSignedOut: result.membersSignedOut,
        sessionsRevoked: result.sessionsRevoked,
        failed: result.failed,
    }));
}
