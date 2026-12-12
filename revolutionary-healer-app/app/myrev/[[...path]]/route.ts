// GET /myrev/<file>: the new My Revolution pages (myrev/), served ONLY to a signed-in member that MY_REVOLUTION_ASSESSMENT allows.
// Server-side gate: the verified session cookie (rh_access, renewed with rh_refresh when needed), never an email from the request.
// Anyone else (no session, other members, switch off or missing) gets a plain 404, so no My Revolution code or page loads for them.
// The files live outside public/ on purpose: there is no static copy to reach directly.
import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { featureAllowed } from "@/lib/features";
import { getEntitlementForEmail, hasSignInAccess } from "@/lib/entitlements";
import { createAirtableSessionStore } from "@/lib/sessionAirtable";
import { ACCESS_COOKIE, accessCookie, ensureAccess, readCookie, refreshCookie, verifyAccessToken } from "@/lib/sessions";

export const dynamic = "force-dynamic";

const TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8", js: "text/javascript; charset=utf-8", css: "text/css; charset=utf-8",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml",
};
const SAFE = /^[A-Za-z0-9_-]+(?:\/[A-Za-z0-9_.-]+)*\.(html|js|css|png|jpe?g|webp|svg)$/;
const ROOT = path.join(process.cwd(), "myrev");

// Dec 12 2026 (speed): every My Revolution file used to be sent "no-store", so each open re-downloaded about 1 MB in ~30 requests, each one
// running this function. The files are now cached in the member's own browser (private, never a shared cache). The cache key is the file
// version: a short hash of everything in myrev/, written into the ?v= of the pages' script and stylesheet links when a page is served.
// A change to any file gives a new version, so a member never keeps old code. Only a request whose ?v= is the current version is cached for long.
let VERSION = "";
function version() {
  if (VERSION) return VERSION;
  const h = createHash("sha1");
  const walk = (dir: string) => {
    for (const name of readdirSync(dir).sort()) {
      const full = path.join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else { h.update(path.relative(ROOT, full)); h.update(readFileSync(full)); }
    }
  };
  try { walk(ROOT); VERSION = h.digest("hex").slice(0, 10); } catch { VERSION = String(Date.now()); }
  return VERSION;
}

function entitled(email: string) {
  return getEntitlementForEmail(email).then(({ entitlement }) => !!hasSignInAccess(entitlement));
}
function notFound() {
  return new NextResponse("Not found", { status: 404, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8", "X-Robots-Tag": "noindex, nofollow" } });
}

export async function GET(req: NextRequest, { params }: { params: { path?: string[] } }) {
  const parts = params.path || [];
  if (!parts.length) return NextResponse.redirect(new URL("/myrev/index.html", req.url), 307);
  const rel = parts.join("/");
  if (!SAFE.test(rel) || rel.includes("..")) return notFound();
  const env = process.env;
  const cookieHeader = req.headers.get("cookie");
  // Fast path: a valid access cookie (no session-store call). Otherwise one renewal, the same way /api/auth/session does it.
  let email = "";
  let renewed: { accessToken: string; refreshToken: string } | null = null;
  const access = verifyAccessToken(readCookie(cookieHeader, ACCESS_COOKIE), env, Date.now());
  if (access) email = access.email;
  else {
    try {
      const ensured: any = await ensureAccess({ cookieHeader, store: createAirtableSessionStore(), env, now: Date.now(), entitled });
      if (ensured.ok) {
        email = ensured.email;
        if (ensured.renewed && ensured.accessToken && ensured.refreshToken) renewed = { accessToken: ensured.accessToken, refreshToken: ensured.refreshToken };
      }
    } catch (err) {
      if (err && typeof err === "object" && "digest" in err && (err as any).digest === "DYNAMIC_SERVER_USAGE") throw err;
      console.error("GET /myrev session check failed", err);
    }
  }
  if (!email || !featureAllowed("MY_REVOLUTION_ASSESSMENT", email, env)) return notFound();
  let body: Buffer;
  try { body = await readFile(path.join(ROOT, rel)); } catch { return notFound(); }
  const ext = (rel.split(".").pop() || "").toLowerCase();
  const ver = version();
  let cache = "private, no-store";
  if (ext === "html") {
    // Pages: link the current file version, and keep the page itself for a minute so opening it twice in a row (the check, then the open) is one request.
    body = Buffer.from(body.toString("utf8").replace(/\?v=[A-Za-z0-9]+/g, "?v=" + ver), "utf8");
    cache = "private, max-age=60";
  } else if (req.nextUrl.searchParams.get("v") === ver) cache = "private, max-age=31536000, immutable";
  else if (ext === "png" || ext === "jpg" || ext === "jpeg" || ext === "webp" || ext === "svg") cache = "private, max-age=3600";
  const res = new NextResponse(body as any, { status: 200, headers: {
    "Content-Type": TYPES[ext] || "application/octet-stream",
    "Cache-Control": cache,
    "X-Robots-Tag": "noindex, nofollow",
  } });
  if (renewed) {
    res.headers.append("Set-Cookie", accessCookie(renewed.accessToken, env));
    res.headers.append("Set-Cookie", refreshCookie(renewed.refreshToken, env));
  }
  return res;
}
