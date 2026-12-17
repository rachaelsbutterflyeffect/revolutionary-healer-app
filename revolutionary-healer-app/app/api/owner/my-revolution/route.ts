// GET /api/owner/my-revolution (owner only, read-only): each member's saved My Revolution.
// Default: one line per member (Revolution, section, focus, recommended activations, finished date, check-ins).
// ?email=<member> adds that member's full saved data. Same verified owner session as the other owner routes.
import { NextRequest, NextResponse } from "next/server";
import { requireOwner } from "@/lib/ownerAuth";
import { createAirtableMyRevolutionStore, normEmail, memberName } from "@/lib/myRevolutionState";

export const dynamic = "force-dynamic";
const store = createAirtableMyRevolutionStore();

export async function GET(req: NextRequest) {
    const owner = await requireOwner(req);
    if (!owner.ok) return owner.response;
    try {
        const rows: any[] = await store.listAll();
        const latest = new Map<string, any>();
        for (const row of rows) {
            const cur = latest.get(row.memberEmail);
            if (!cur || String(row.updatedAt) > String(cur.updatedAt)) latest.set(row.memberEmail, row);
        }
        const one = normEmail(req.nextUrl.searchParams.get("email"));
        const members = Array.from(latest.values()).map((row) => ({
            email: row.memberEmail,
            // Read from the saved data, so members who finished before this update show their name too.
            memberName: memberName(row.keys) || (row.summary && row.summary.memberName) || "",
            savedAt: row.updatedAt,
            ...(row.summary || {}),
            ...(one && one === row.memberEmail ? { saved: row.keys } : {}),
        })).sort((a: any, b: any) => String(b.finishedAt || "").localeCompare(String(a.finishedAt || "")) || a.email.localeCompare(b.email));
        return owner.finish(NextResponse.json({
            note: "Saved from each member's app since Dec 14 2026. A member appears after she opens My Revolution once with this update.",
            finished: members.filter((m: any) => m.finished).length,
            members,
        }, { headers: { "Cache-Control": "no-store" } }));
    } catch (err) {
        console.error("owner my-revolution failed", err);
        return owner.finish(NextResponse.json({ error: "My Revolution results are unavailable." }, { status: 503 }));
    }
}
