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
  const csv = req.nextUrl.searchParams.get("format") === "csv";
  const q = (v: unknown) => '"' + String(v ?? "").replace(/"/g, '""') + '"';
  if (req.nextUrl.searchParams.get("view") === "love") {
    // Love notes: 3-5 star replies with words, for testimonials. share OK = the member left "Rachael can share my words" checked.
    const love = rows.filter((x: any) => Number(x.stars) >= 3 && String(x.text || "").trim()).map((x: any) => ({
      name: x.memberName || "", email: x.memberEmail || "", stars: x.stars, date: x.torontoDay || String(x.at || "").slice(0, 10),
      words: x.text, shareOk: x.share_ok !== false,
    }));
    if (csv) {
      const out = ["name,email,stars,date,words,share OK", ...love.map((x: any) => [x.name, x.email, x.stars, x.date, x.words, x.shareOk ? "yes" : "no"].map(q).join(","))].join("\n");
      return owner.finish(new NextResponse(out, { headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" } }));
    }
    return owner.finish(NextResponse.json({ view: "love", count: love.length, loveNotes: love }, { headers: { "Cache-Control": "no-store" } }));
  }
  if (csv) {
    const all = ["stars,kind,member name,member email,text,time (UTC)", ...rows.map((x: any) => [x.stars, x.kind, x.memberName, x.memberEmail, x.text, x.at].map(q).join(","))].join("\n");
    return owner.finish(new NextResponse(all, { headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" } }));
  }
  return owner.finish(NextResponse.json({ count: rows.length, ratings: rows }, { headers: { "Cache-Control": "no-store" } }));
}
