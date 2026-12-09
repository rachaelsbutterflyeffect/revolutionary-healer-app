// POST /api/owner/signout { email } (owner only): signs one member out by revoking their
// server sessions (revokeEmail). No password change, no email. Logs an owner_signout event.
import { NextRequest, NextResponse } from "next/server";
import { createAirtableActivityStore } from "@/lib/activityStore";
import { requireOwner } from "@/lib/ownerAuth";
import { ownerSignOutActivity, signOutMember } from "@/lib/ownerSignout";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
    const owner = await requireOwner(req);
    if (!owner.ok) return owner.response;
    let body: any = {};
    try { body = await req.json(); } catch { body = {}; }
    let result;
    try {
        result = await signOutMember({ email: body.email, store: owner.sessions, now: Date.now() });
    } catch (err) {
        console.error("owner sign-out failed", err);
        return owner.finish(NextResponse.json({ ok: false, error: "The sessions were not revoked. Try again." }, { status: 503 }));
    }
    if (!result.ok) return owner.finish(NextResponse.json({ ok: false, error: "Enter one member email." }, { status: 400 }));
    try {
        await createAirtableActivityStore().create(ownerSignOutActivity({
            mode: "single", target: result.email, sessionsRevoked: result.sessionsRevoked, members: 1, ownerEmail: owner.email,
        }));
    } catch (err) { console.error("owner sign-out tracker was not stored", err); }
    return owner.finish(NextResponse.json({ ok: true, email: result.email, sessionsRevoked: result.sessionsRevoked }));
}
