// /api/my-revolution : My Revolution initial assessment (MY_REVOLUTION_ASSESSMENT). Everyone not allowed by the
// flag gets a 404 before anything is read or written, so production is unchanged until the flag is set.
//   GET  ?email=                         -> { record, entry, history counts }
//   POST { action: "save", state }       -> autosave the draft (one row per member)
//   POST { action: "insights", consent } -> with the member's yes only: suggestions from their past app data
//   POST { action: "adapt", ... }        -> read a written answer: themes, a short reflection, maybe one follow-up
//   POST { action: "synthesize", ... }   -> a first draft of their Revolution's name, goal and outcome
//   POST { action: "confirm", revolution } -> begin the Revolution (idempotent, never a second one)
//   POST { action: "update", revolution }  -> refine after confirming
// Identity: the signed-in session email when there is one (a different body email is refused). Without a
// session it falls back to the app's saved email, like the other member routes, but past data is never read.
import { NextRequest, NextResponse } from "next/server";
import { featureAllowed } from "@/lib/features";
import { getEntitlementForEmail } from "@/lib/entitlements";
import { ACCESS_COOKIE, readCookie, verifyAccessToken } from "@/lib/sessions";
import {
    aiAdapt, aiInsights, aiSynthesize, confirmRevolution, defaultStore, fallbackInsights, gatherHistory, historyCounts,
    loadRecord, publicView, safeEmail, saveDraft, updateConfirmed,
} from "@/lib/myRevolution";

export const dynamic = "force-dynamic";
const FLAG = "MY_REVOLUTION_ASSESSMENT";
const json = (body: any, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function who(req: NextRequest, claimed: string) {
    const access = verifyAccessToken(readCookie(req.headers.get("cookie"), ACCESS_COOKIE), process.env, Date.now());
    const body = safeEmail(claimed);
    if (access && body && access.email !== body) return { error: json({ error: "Please sign in again." }, 403) };
    const email = access ? access.email : body;
    if (!email || !featureAllowed(FLAG, email)) return { error: json({ error: "not found" }, 404) };
    const { record, entitlement } = await getEntitlementForEmail(email);
    if (!entitlement.canUseBase) return { error: json({ error: "not entitled" }, 403) };
    return { email, verified: !!access, memberId: record?.id as string | undefined };
}

export async function GET(req: NextRequest) {
    try {
        const id = await who(req, req.nextUrl.searchParams.get("email") || "");
        if ("error" in id) return id.error;
        const store = await defaultStore();
        const [{ primary }, counts] = await Promise.all([loadRecord(store, id.email), historyCounts(id.email)]);
        // Existing member = has any earlier app history (counts only; nothing is read until they say yes).
        const entry = primary?.meta?.entry || (counts.any ? "existing" : "new");
        return json({ ok: true, entry, verified: id.verified, hasHistory: counts.any, record: publicView(primary) });
    } catch (err: any) {
        console.error("GET /api/my-revolution failed", err);
        return json({ error: "Couldn't load your Revolution right now." }, 500);
    }
}

export async function POST(req: NextRequest) {
    let body: any = null;
    try { body = await req.json(); } catch { return json({ error: "Invalid JSON." }, 400); }
    try {
        const id = await who(req, body?.email || "");
        if ("error" in id) return id.error;
        const store = await defaultStore();
        const action = String(body?.action || "");
        if (action === "save") {
            await saveDraft(store, { email: id.email, state: body.state, entry: body.entry, consent: body.consent, memberId: id.memberId });
            return json({ ok: true });
        }
        if (action === "insights") {
            if (body.consent !== true) return json({ error: "Permission is needed first." }, 400);
            if (!id.verified) return json({ ok: true, insights: [], category: null, goal: null, note: "signin" });
            const history = await gatherHistory(id.email);
            const found = (await aiInsights(history)) || fallbackInsights(history);
            return json({ ok: true, ...found });
        }
        if (action === "adapt") {
            const out = await aiAdapt({ prompt: body.prompt, text: body.text, category: body.category, wantFollowUp: body.wantFollowUp === true });
            return json({ ok: true, ...out });
        }
        if (action === "synthesize") {
            const out = await aiSynthesize(body.summary || {});
            return json({ ok: true, draft: out });
        }
        if (action === "confirm") {
            const { row, duplicate } = await confirmRevolution(store, { email: id.email, revolution: body.revolution, entry: body.entry, memberId: id.memberId });
            return json({ ok: true, duplicate, record: publicView(row) });
        }
        if (action === "update") {
            await updateConfirmed(store, { email: id.email, revolution: body.revolution });
            const { primary } = await loadRecord(store, id.email);
            return json({ ok: true, record: publicView(primary) });
        }
        return json({ error: "Unknown action." }, 400);
    } catch (err: any) {
        if (err && err.status) return json({ error: err.message }, err.status);
        console.error("POST /api/my-revolution failed", err);
        return json({ error: "Couldn't save right now. Your answers are kept on this device." }, 500);
    }
}
