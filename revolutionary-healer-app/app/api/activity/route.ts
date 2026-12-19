import { NextRequest, NextResponse } from "next/server";
import { BATCH_LIMIT, burstCheck, stampActivity, validateActivityEvent } from "@/lib/activity";
import { createAirtableActivityStore } from "@/lib/activityStore";
import { readCookie, ACCESS_COOKIE, verifyAccessToken } from "@/lib/sessions";

const store = createAirtableActivityStore();
// Recent accepted batch times per device, on this server instance.
const recentBatches = new Map<string, number[]>();

export async function POST(req: NextRequest) {
    let body: any = null;
    try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
    const events = Array.isArray(body?.events) ? body.events.slice(0, BATCH_LIMIT) : [];
    if (!events.length) return NextResponse.json({ error: "No events." }, { status: 400 });
    const deviceId = String(events[0]?.deviceId || "");
    const now = Date.now();
    // Burst limit per device, kept in memory. The old rule also read the
    // device's last stored event from Airtable on every request, which added a
    // lookup before each batch; a refused batch is simply retried by the app.
    const burst = burstCheck(recentBatches.get(deviceId), now);
    if (!burst.allowed) {
        const wait = Math.max(1, Math.ceil((burst.recent[0] + 60000 - now) / 1000));
        return NextResponse.json({ error: "Slow down.", code: "rate_limited", retryAfterSeconds: wait }, { status: 429, headers: { "Retry-After": String(wait) } });
    }
    const access = verifyAccessToken(readCookie(req.headers.get("cookie"), ACCESS_COOKIE), process.env, now);
    const saved = [];
    try {
        for (const input of events) {
            const parsed = validateActivityEvent(input);
            if (parsed.error || !parsed.value) return NextResponse.json({ error: parsed.error || "Invalid event." }, { status: 400 });
            if (parsed.value.deviceId !== events[0].deviceId) {
                return NextResponse.json({ error: "Mixed devices." }, { status: 400 });
            }
            const row = stampActivity(parsed.value, { now, email: access?.email, verified: !!access });
            saved.push(await store.create(row));
        }
    } catch (err) {
        console.error("POST /api/activity failed", err);
        return NextResponse.json({ error: "Activity was not stored.", code: "activity_storage_unavailable" }, { status: 503 });
    }
    if (deviceId) {
        burst.recent.push(now);
        recentBatches.set(deviceId, burst.recent);
        if (recentBatches.size > 5000) {
            for (const [key, times] of recentBatches) {
                if (!times.length || now - times[times.length - 1] >= 60000) recentBatches.delete(key);
            }
        }
    }
    return NextResponse.json({ ok: true, stored: saved.length, verified: !!access });
}
