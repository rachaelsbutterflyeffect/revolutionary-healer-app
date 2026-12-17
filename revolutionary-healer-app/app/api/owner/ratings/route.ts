// GET /api/owner/ratings  -> star rating submissions, newest first (owner sign-in required). ?format=csv for a spreadsheet.
import { NextRequest, NextResponse } from "next/server";
import Airtable from "airtable";
import { requireOwner } from "@/lib/ownerAuth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const owner = await requireOwner(req);
  if (!owner.ok) return owner.response;
  const env = process.env;
  const base = new Airtable({ apiKey: env.AIRTABLE_API_KEY }).base(env.AIRTABLE_BASE_ID!);
  const recs = await base("Events").select({ filterByFormula: '{type}="app_rating"', sort: [{ field: "created_at", direction: "desc" }], fields: ["type", "meta", "created_at"] }).all();
  const rows = recs.map((r) => { try { return JSON.parse(String(r.fields.meta || "{}")); } catch { return null; } }).filter(Boolean);
  if (req.nextUrl.searchParams.get("format") === "csv") {
    const q = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
    const csv = ["stars,kind,member name,member email,text,time (UTC)", ...rows.map((x: any) => [x.stars, x.kind, x.memberName, x.memberEmail, x.text, x.at].map(q).join(","))].join("\n");
    return owner.finish(new NextResponse(csv, { headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" } }));
  }
  return owner.finish(NextResponse.json({ count: rows.length, ratings: rows }, { headers: { "Cache-Control": "no-store" } }));
}
