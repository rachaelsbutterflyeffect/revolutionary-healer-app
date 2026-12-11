// GET /api/owner/members (owner only, read-only): every member email with how many
// server sessions are still signed in, for the owner panel's per-member Sign out button.
import { NextRequest, NextResponse } from "next/server";
import { listMembersForOwner } from "@/lib/airtable";
import { requireOwner } from "@/lib/ownerAuth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
    const owner = await requireOwner(req);
    if (!owner.ok) return owner.response;
    try {
        const now = Date.now();
        const [members, rows] = await Promise.all([listMembersForOwner(), (owner.sessions as any).listAll()]);
        const live = new Map<string, { count: number; lastExpiry: number }>();
        for (const row of rows as any[]) {
            if (row.revokedAt || !(Number(row.refreshExpiresAt) > now)) continue;
            const key = String(row.memberEmail || "").toLowerCase();
            const cur = live.get(key) || { count: 0, lastExpiry: 0 };
            cur.count += 1;
            cur.lastExpiry = Math.max(cur.lastExpiry, Number(row.refreshExpiresAt) || 0);
            live.set(key, cur);
        }
        const seen = new Set<string>();
        const list = members.filter((m: any) => (seen.has(m.email) ? false : (seen.add(m.email), true))).map((m: any) => ({
            email: m.email,
            memberActive: m.memberActive,
            tierActive: m.tierActive,
            signedInSessions: live.get(m.email)?.count || 0,
            signedInUntil: live.get(m.email)?.lastExpiry ? new Date(live.get(m.email)!.lastExpiry).toISOString() : null,
        }));
        list.sort((a: any, b: any) => a.email.localeCompare(b.email));
        return owner.finish(NextResponse.json({ members: list }, { headers: { "Cache-Control": "no-store" } }));
    } catch (err) {
        console.error("owner members list failed", err);
        return owner.finish(NextResponse.json({ error: "Member list is unavailable." }, { status: 503 }));
    }
}
