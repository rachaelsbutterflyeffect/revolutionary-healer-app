// POST /api/rating  { stars: 1-5, text, name, email, page }
// Star rating feedback (Dec 17 2026, PREVIEW). Saves one row on the existing Events table as type "app_rating"
// (stars, text, member name, member email, timestamp), the same way usage activity is stored, plus a
// "rating_submitted" usage event with the stars. Never writes to the live base app34uRhAclIR32IU unless this is production.
import { NextRequest, NextResponse } from "next/server";
import Airtable from "airtable";
import { randomUUID } from "node:crypto";
import { createAirtableActivityStore } from "@/lib/activityStore";
import { readCookie, ACCESS_COOKIE, verifyAccessToken, isOwnerEmail } from "@/lib/sessions";

export const dynamic = "force-dynamic";
const LIVE_BASE = "app34uRhAclIR32IU";
// OWNER ONLY (Dec 17 2026): while true, only Rachael (the owner, same check as /api/owner/*) can see and send ratings.
// Full launch later: set this to false here and OWNER_ONLY = false in public/rh-rating.js.
const OWNER_ONLY = false;
function sessionEmail(req: NextRequest) {
  const a: any = verifyAccessToken(readCookie(req.headers.get("cookie"), ACCESS_COOKIE), process.env, Date.now());
  return a?.email ? String(a.email) : "";
}

// GET /api/rating -> { show: boolean }. Read-only. Tells the page whether to show the rating bar.
export async function GET(req: NextRequest) {
  const email = sessionEmail(req);
  const show = !!email && (!OWNER_ONLY || isOwnerEmail(email));
  return NextResponse.json({ show }, { headers: { "Cache-Control": "no-store" } });
}

function clean(v: unknown, max: number) {
  return String(v ?? "").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, " ").trim().slice(0, max);
}
function torontoDay(now: number) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(now));
}

export async function POST(req: NextRequest) {
  let body: any = null;
  try { body = await req.json(); } catch { return NextResponse.json({ error: "Invalid JSON." }, { status: 400 }); }
  if (OWNER_ONLY && !isOwnerEmail(sessionEmail(req))) return NextResponse.json({ ok: false, stored: false, reason: "owner_only" }, { status: 403 });
  // Full launch: ratings still need a signed-in member session; signed-out posts are rejected and nothing is stored.
  if (!sessionEmail(req)) return NextResponse.json({ ok: false, stored: false, reason: "signed_out" }, { status: 401 });
  const stars = Number(body?.stars);
  if (![1, 2, 3, 4, 5].includes(stars)) return NextResponse.json({ error: "Invalid stars." }, { status: 400 });
  const env = process.env;
  if (!env.AIRTABLE_API_KEY || !env.AIRTABLE_BASE_ID) return NextResponse.json({ error: "Not stored." }, { status: 503 });
  if (env.AIRTABLE_BASE_ID === LIVE_BASE && env.VERCEL_ENV !== "production") {
    return NextResponse.json({ ok: true, stored: false, reason: "preview_live_base_blocked" });
  }
  const now = Date.now();
  const access: any = verifyAccessToken(readCookie(req.headers.get("cookie"), ACCESS_COOKIE), env, now);
  const email = clean(access?.email || body?.email, 200).toLowerCase();
  const row = {
    id: randomUUID(), stars, text: clean(body?.text, 2000), memberName: clean(body?.name, 80), memberEmail: email,
    verified: !!access, kind: stars <= 2 ? "improve" : "love", page: clean(body?.page, 80),
    share_ok: stars >= 3 ? body?.share_ok !== false : null,
    at: new Date(now).toISOString(), torontoDay: torontoDay(now),
  };
  try {
    const base = new Airtable({ apiKey: env.AIRTABLE_API_KEY }).base(env.AIRTABLE_BASE_ID);
    await base("Events").create([{ fields: { type: "app_rating", meta: JSON.stringify(row), created_at: row.at } }]);
  } catch (err) {
    console.error("POST /api/rating failed", err);
    return NextResponse.json({ error: "Not stored." }, { status: 503 });
  }
  // Usage tracker: rating_submitted with the stars. Best effort; the rating itself is already saved.
  try {
    await createAirtableActivityStore().create({
      eventId: randomUUID(), deviceId: randomUUID(), event: "my_revolution", step: "rating_submitted", stage: stars,
      verified: !!access, memberEmail: access?.email ? String(access.email).toLowerCase() : null, isTest: false,
      at: row.at, torontoDay: row.torontoDay,
    } as any);
  } catch (err) { console.error("rating_submitted tracker failed", err); }
  return NextResponse.json({ ok: true, stored: true });
}
