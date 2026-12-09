// Owner check shared by the owner routes: the same verified session + OWNER_EMAIL test
// that /api/owner/activity uses. It never reads an email from the request body.
import { NextRequest, NextResponse } from "next/server";
import { getEntitlementForEmail, hasSignInAccess } from "@/lib/entitlements";
import { createAirtableSessionStore } from "@/lib/sessionAirtable";
import { accessCookie, ensureAccess, isOwnerEmail, refreshCookie } from "@/lib/sessions";

function entitled(email: string) {
    return getEntitlementForEmail(email).then(({ entitlement }) => !!hasSignInAccess(entitlement));
}

export async function requireOwner(req: NextRequest) {
    const env = process.env;
    const sessions = createAirtableSessionStore();
    let ensured: any;
    try {
        ensured = await ensureAccess({ cookieHeader: req.headers.get("cookie"), store: sessions, env, now: Date.now(), entitled });
    } catch (err) {
        if (err && typeof err === "object" && "digest" in err && (err as any).digest === "DYNAMIC_SERVER_USAGE") throw err;
        console.error("owner session refresh failed", err);
        return { ok: false as const, response: NextResponse.json({ error: "Session store unavailable.", code: "session_storage_unavailable" }, { status: 503 }) };
    }
    const finish = (res: NextResponse) => {
        if (ensured.renewed && ensured.accessToken && ensured.refreshToken) {
            res.headers.append("Set-Cookie", accessCookie(ensured.accessToken, env));
            res.headers.append("Set-Cookie", refreshCookie(ensured.refreshToken, env));
        }
        return res;
    };
    if (!ensured.ok || !isOwnerEmail(ensured.email)) {
        return { ok: false as const, response: finish(NextResponse.json({ error: "Owner sign-in required.", code: "owner_auth", signIn: "/?next=/owner" }, { status: 401 })) };
    }
    return { ok: true as const, email: ensured.email as string, sessions, finish };
}
