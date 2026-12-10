// GET /api/home-holidays?email=  ->  the Home for the Holidays activation record, or 404.
// 404 for everyone before go-live except the owner preview list (see lib/homeHolidays.js). Server clock only. Never cached.
import { NextRequest, NextResponse } from "next/server";
import { homeHolidaysAllowed, homeHolidaysRecord } from "@/lib/homeHolidays";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const email = req.nextUrl.searchParams.get("email") || "";
  if (!homeHolidaysAllowed(email)) {
    return NextResponse.json({ error: "not found" }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json(homeHolidaysRecord(), { headers: { "Cache-Control": "no-store" } });
}
