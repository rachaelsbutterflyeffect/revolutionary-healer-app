import { NextRequest, NextResponse } from "next/server";
import { listMembersForGroups } from "@/lib/airtable";
import { groupMembers } from "@/lib/memberGroups";
import { getEntitlementForEmail, hasSignInAccess } from "@/lib/entitlements";
import { createAirtableSessionStore } from "@/lib/sessionAirtable";
import { accessCookie, ensureAccess, isOwnerEmail, refreshCookie } from "@/lib/sessions";

const sessions = createAirtableSessionStore();

function entitled(email: string) {
    return getEntitlementForEmail(email).then(({ entitlement }) => !!hasSignInAccess(entitlement));
}

export async function GET(req: NextRequest) {
    const env = process.env;
    const now = Date.now();
    let ensured;
    try {
        ensured = await ensureAccess({ cookieHeader: req.headers.get("cookie"), store: sessions, env, now, entitled });
    } catch (err) {
        if (err && typeof err === "object" && "digest" in err && err.digest === "DYNAMIC_SERVER_USAGE") throw err;
        console.error("owner member groups session failed", err);
        return NextResponse.json({ error: "Session store unavailable.", code: "session_storage_unavailable" }, { status: 503 });
    }
    const finish = (res: NextResponse) => {
        if (ensured.renewed && ensured.accessToken && ensured.refreshToken) {
            res.headers.append("Set-Cookie", accessCookie(ensured.accessToken, env));
            res.headers.append("Set-Cookie", refreshCookie(ensured.refreshToken, env));
        }
        return res;
    };
    if (!ensured.ok || !isOwnerEmail(ensured.email)) {
        return finish(NextResponse.json({ error: "Owner sign-in required.", code: "owner_auth", signIn: "/?next=/owner" }, { status: 401 }));
    }
    try {
        const members = await listMembersForGroups();
        return finish(NextResponse.json({ groups: groupMembers(members) }));
    } catch (err) {
        console.error("owner member groups failed", err);
        return finish(NextResponse.json({ error: "Member groups are unavailable.", code: "member_groups_unavailable" }, { status: 503 }));
    }
}
