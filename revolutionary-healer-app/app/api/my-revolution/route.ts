// /api/my-revolution: the signed-in member's My Revolution, saved on the server (Dec 14 2026).
// GET loads it, POST saves it. The member is the verified session (rh_access, renewed with rh_refresh), never an email from the request.
// The page's own assessment calls (drafts, confirm) still run in the browser (myrev/mock-api.js); this route only keeps a copy per member.
import { NextRequest, NextResponse } from "next/server";
import { featureAllowed } from "@/lib/features";
import { getEntitlementForEmail, hasSignInAccess } from "@/lib/entitlements";
import { createAirtableSessionStore } from "@/lib/sessionAirtable";
import { ACCESS_COOKIE, accessCookie, ensureAccess, readCookie, refreshCookie, verifyAccessToken } from "@/lib/sessions";
import { cleanKeys, createAirtableMyRevolutionStore, normEmail } from "@/lib/myRevolutionState";
import { getShiftsByEmail, getGapMethodResultByEmail } from "@/lib/airtable";
import { classify } from "@/lib/revolutionSections";

// Dec 19 2026 (Rachael): a finished GAP Method run counts a little on the progress line, like one
// finished activation. Read-only: the same completed runs the My Revolution GAP section lists.
async function gapRunDates(email: string): Promise<string[]> {
    try {
        const [rows, gr]: any[] = await Promise.all([getShiftsByEmail(email), getGapMethodResultByEmail(email).catch(() => null)]);
        const shifts = rows.map((r: any) => ({ id: r.id, methodName: r.fields.method_name ?? "", createdAt: r.fields.created_at ?? "" }));
        const g = gr?.fields;
        const gapResult = g ? { completedAt: g.diagnostic_completed_at, shiftCreated: !!g.shift_created, linkedShift: Array.isArray(g.Shifts) && g.Shifts.length > 0 } : null;
        return classify({ shifts, pulls: [], gapResult } as any).gap.map((x: any) => String(x.at || "")).filter(Boolean);
    } catch (err) {
        console.error("/api/my-revolution GAP runs read failed", err);
        return [];
    }
}

export const dynamic = "force-dynamic";

const store = createAirtableMyRevolutionStore();
const NO_STORE = { "Cache-Control": "no-store" };

function entitled(email: string) {
    return getEntitlementForEmail(email).then(({ entitlement }) => !!hasSignInAccess(entitlement));
}

async function member(req: NextRequest) {
    const env = process.env;
    const cookieHeader = req.headers.get("cookie");
    const access = verifyAccessToken(readCookie(cookieHeader, ACCESS_COOKIE), env, Date.now());
    let email = access ? String(access.email) : "";
    let renewed: { accessToken: string; refreshToken: string } | null = null;
    if (!email) {
        try {
            const ensured: any = await ensureAccess({ cookieHeader, store: createAirtableSessionStore(), env, now: Date.now(), entitled });
            if (ensured.ok) {
                email = ensured.email;
                if (ensured.renewed && ensured.accessToken && ensured.refreshToken) renewed = { accessToken: ensured.accessToken, refreshToken: ensured.refreshToken };
            }
        } catch (err) {
            if (err && typeof err === "object" && "digest" in err && (err as any).digest === "DYNAMIC_SERVER_USAGE") throw err;
            console.error("/api/my-revolution session check failed", err);
        }
    }
    const finish = (res: NextResponse) => {
        if (renewed) {
            res.headers.append("Set-Cookie", accessCookie(renewed.accessToken, env));
            res.headers.append("Set-Cookie", refreshCookie(renewed.refreshToken, env));
        }
        return res;
    };
    const ok = !!email && featureAllowed("MY_REVOLUTION_ASSESSMENT", email, env);
    return { ok, email: normEmail(email), finish };
}

export async function GET(req: NextRequest) {
    const m = await member(req);
    if (!m.ok) return m.finish(NextResponse.json({ error: "Sign-in required.", code: "auth" }, { status: 401, headers: NO_STORE }));
    try {
        const [row, gapRuns] = await Promise.all([store.get(m.email), gapRunDates(m.email)]);
        return m.finish(NextResponse.json({ ok: true, email: m.email, keys: row ? row.keys : null, updatedAt: row ? row.updatedAt : null, gapRuns }, { headers: NO_STORE }));
    } catch (err) {
        console.error("GET /api/my-revolution failed", err);
        return m.finish(NextResponse.json({ error: "Not available right now.", code: "my_revolution_storage_unavailable" }, { status: 503, headers: NO_STORE }));
    }
}

export async function POST(req: NextRequest) {
    const m = await member(req);
    if (!m.ok) return m.finish(NextResponse.json({ error: "Sign-in required.", code: "auth" }, { status: 401, headers: NO_STORE }));
    let body: any = null;
    try { body = await req.json(); } catch { return m.finish(NextResponse.json({ error: "Invalid JSON." }, { status: 400, headers: NO_STORE })); }
    // The browser says whose data it is sending. If that is not the signed-in member (a shared phone, a stale saved email), nothing is saved.
    if (normEmail(body?.forEmail) !== m.email) return m.finish(NextResponse.json({ error: "Account mismatch.", code: "account_mismatch" }, { status: 409, headers: NO_STORE }));
    const cleaned = cleanKeys(body?.keys);
    if (cleaned.error || !cleaned.keys) return m.finish(NextResponse.json({ error: cleaned.error || "No data." }, { status: 400, headers: NO_STORE }));
    try {
        const saved = await store.save(m.email, cleaned.keys);
        if (!saved) return m.finish(NextResponse.json({ error: "Too large.", code: "too_large" }, { status: 413, headers: NO_STORE }));
        return m.finish(NextResponse.json({ ok: true, updatedAt: saved.updatedAt }, { headers: NO_STORE }));
    } catch (err) {
        console.error("POST /api/my-revolution failed", err);
        return m.finish(NextResponse.json({ error: "Not saved.", code: "my_revolution_storage_unavailable" }, { status: 503, headers: NO_STORE }));
    }
}
