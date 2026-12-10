// Home for the Holidays activation (Dec 10 2026). A regular activation (no series), self-hosted MP4.
//
// TIME GATE (server side). The activation is invisible and unreachable until GO_LIVE_AT, then appears on its own.
// No deploy, no env change and no manual step is needed at go-live. Every check below reads the server clock:
//   - /api/features (flag `homeHolidays`) decides whether the browser loads public/home-holidays.js at all
//   - /api/home-holidays hands out the activation record (title, copy, video URL) and 404s before go-live
//   - lib/codeChat.js only lets the chatbot know about / link to it once it is live
// Nothing about the activation (copy, video URL) is in any static file, so a direct link or slug does nothing before go-live.
//
// Go-live default: 2026-12-21 08:00 America/Toronto = 2026-12-21T13:00:00Z.
// Overrides (all optional, Vercel env vars):
//   HOME_HOLIDAYS_GO_LIVE            ISO time WITH a zone (e.g. 2026-12-21T13:00:00Z). Missing or invalid = the default above.
//   HOME_HOLIDAYS_PREVIEW_ALLOWLIST  comma-separated emails that see it before go-live (owner preview).
//                                    Missing = falls back to SHIFTING_2027_EXPERIENCE_ALLOWLIST (Rachael's two emails).
//   HOME_HOLIDAYS_VIDEO_URL          https URL of the MP4 (default: the Vercel Blob copy below).
const norm = (e) => String(e || "").trim().toLowerCase();
const list = (s) => String(s || "").split(",").map(norm).filter(Boolean);

export const HOME_HOLIDAYS_SLUG = "home-for-the-holidays";
export const DEFAULT_GO_LIVE = "2026-12-21T13:00:00Z";
const DEFAULT_VIDEO = "https://veexrgmwlymnabzt.public.blob.vercel-storage.com/home-holidays/home-for-the-holidays-peH5y8yrCktBCADWZXmEtvI7Ime2ut.mp4";

export function goLiveMs(env = process.env) {
  const raw = String(env.HOME_HOLIDAYS_GO_LIVE || "").trim();
  // Needs an explicit zone (Z or +/-hh:mm) so a typo can never turn it on early by being read as server-local time.
  if (raw && /(?:Z|[+-]\d{2}:?\d{2})$/i.test(raw)) {
    const t = Date.parse(raw);
    if (!Number.isNaN(t)) return t;
  }
  return Date.parse(DEFAULT_GO_LIVE);
}

export function homeHolidaysLive(env = process.env, now = Date.now()) {
  return now >= goLiveMs(env);
}

export function previewList(env = process.env) {
  const own = list(env.HOME_HOLIDAYS_PREVIEW_ALLOWLIST);
  return own.length ? own : list(env.SHIFTING_2027_EXPERIENCE_ALLOWLIST);
}

// live  -> every signed-in member (any email)   before go-live -> only the owner preview list
export function homeHolidaysAllowed(email, env = process.env, now = Date.now()) {
  const me = norm(email);
  if (!me || !me.includes("@")) return false;
  if (homeHolidaysLive(env, now)) return true;
  return previewList(env).includes(me);
}

// Copy: approved wording from Rachael's direction (Dec 10 2026), pending her final OK.
export function homeHolidaysRecord(env = process.env, now = Date.now()) {
  const video = String(env.HOME_HOLIDAYS_VIDEO_URL || "").trim();
  return {
    slug: HOME_HOLIDAYS_SLUG,
    title: "Home for the Holidays",
    description: "Go home for the holidays feeling like yourself. This activation clears the old family energy you carry, cuts the cords that drain you, and sets your field for peace, laughter and joy all season.",
    whatFor: "Use this when you want to love your family without abandoning yourself, and leave the holidays lighter instead of drained.",
    whenToUseIntro: "Reach for Home for the Holidays:",
    whenToUse: [
      "Before the holiday season starts",
      "Right before you go see your family",
      "Right after you see your family",
      "Any time old family patterns or judgments start to stir",
    ],
    categories: ["Energy + Frequency", "Mind + Body"],
    length: "14 min",
    videoSrc: /^https:\/\//i.test(video) ? video : DEFAULT_VIDEO,
    cover: "/images/covers/home-for-the-holidays.webp",
    coverCard: "/images/covers/home-for-the-holidays-640.webp",
    coverSquare: "/images/covers/home-for-the-holidays-square.webp",
    newAdded: "2026-12-21",
    newUntil: "2027-01-04", // NEW tag runs two weeks from go-live
    live: homeHolidaysLive(env, now),
    goLive: new Date(goLiveMs(env)).toISOString(),
  };
}

// Entry for the chatbot catalog (lib/codeChat.js). Only after go-live, so the bot never links it early.
export function homeHolidaysCatalogEntry(env = process.env, now = Date.now()) {
  if (!homeHolidaysLive(env, now)) return null;
  const r = homeHolidaysRecord(env, now);
  return { slug: r.slug, title: r.title, description: r.description, categories: r.categories };
}
