// node scripts/test-home-holidays.mjs -- Home for the Holidays server-side time gate (lib/homeHolidays.js).
import assert from "node:assert/strict";
import { homeHolidaysAllowed, homeHolidaysLive, homeHolidaysRecord, homeHolidaysCatalogEntry, goLiveMs, DEFAULT_GO_LIVE } from "../lib/homeHolidays.js";
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok", name); };
const OWNER = "rachaelsbutterflyeffect@gmail.com";
const ENV = { SHIFTING_2027_EXPERIENCE_ALLOWLIST: `${OWNER}, rachael.ball08@gmail.com` };
const GO = Date.parse("2026-12-21T13:00:00Z"); // 8:00 AM America/Toronto
t("default go-live is Dec 21 2026 8 AM Toronto", () => { assert.equal(goLiveMs({}), GO); assert.equal(DEFAULT_GO_LIVE, "2026-12-21T13:00:00Z"); });
t("one millisecond before: not live, member sees nothing", () => { assert.equal(homeHolidaysLive(ENV, GO - 1), false); assert.equal(homeHolidaysAllowed("member@example.com", ENV, GO - 1), false); });
t("exactly at go-live: live for every signed-in email, no deploy", () => { assert.equal(homeHolidaysLive(ENV, GO), true); assert.equal(homeHolidaysAllowed("member@example.com", ENV, GO), true); });
t("after go-live stays live", () => assert.equal(homeHolidaysAllowed("member@example.com", ENV, GO + 86400000), true));
t("before go-live: owner preview list only (falls back to the 2027 allowlist)", () => { assert.equal(homeHolidaysAllowed(OWNER, ENV, GO - 5), true); assert.equal(homeHolidaysAllowed(" RACHAEL.BALL08@gmail.com ", ENV, GO - 5), true); assert.equal(homeHolidaysAllowed("other@example.com", ENV, GO - 5), false); });
t("own preview allowlist wins over the fallback", () => { const e = { ...ENV, HOME_HOLIDAYS_PREVIEW_ALLOWLIST: "only@example.com" }; assert.equal(homeHolidaysAllowed("only@example.com", e, GO - 5), true); assert.equal(homeHolidaysAllowed(OWNER, e, GO - 5), false); });
t("no email / not an email = never", () => { assert.equal(homeHolidaysAllowed("", ENV, GO + 1), false); assert.equal(homeHolidaysAllowed("nobody", ENV, GO + 1), false); });
t("no allowlist and not live = nobody", () => assert.equal(homeHolidaysAllowed(OWNER, {}, GO - 5), false));
t("HOME_HOLIDAYS_GO_LIVE override moves the date (earlier and later)", () => {
  assert.equal(homeHolidaysAllowed("member@example.com", { HOME_HOLIDAYS_GO_LIVE: "2026-12-01T00:00:00Z" }, GO - 5), true);
  assert.equal(homeHolidaysAllowed("member@example.com", { HOME_HOLIDAYS_GO_LIVE: "2027-01-01T00:00:00Z" }, GO + 5), false);
  assert.equal(goLiveMs({ HOME_HOLIDAYS_GO_LIVE: "2026-12-21T08:00:00-05:00" }), GO);
});
t("override without a zone or garbage falls back to the default (never early)", () => { assert.equal(goLiveMs({ HOME_HOLIDAYS_GO_LIVE: "2026-12-01T00:00:00" }), GO); assert.equal(goLiveMs({ HOME_HOLIDAYS_GO_LIVE: "soon" }), GO); });
t("record: categories, copy, video and covers", () => {
  const r = homeHolidaysRecord({}, GO - 1);
  assert.equal(r.slug, "home-for-the-holidays"); assert.equal(r.title, "Home for the Holidays");
  assert.deepEqual(r.categories, ["Energy + Frequency", "Mind + Body"]);
  assert.match(r.videoSrc, /^https:\/\/.+\.mp4$/); assert.equal(r.live, false); assert.equal(r.goLive, "2026-12-21T13:00:00.000Z");
  assert.equal(r.cover, "/images/covers/home-for-the-holidays.webp");
  assert.equal(r.whenToUse.length, 4); assert.equal(r.whenToUseIntro, "Reach for Home for the Holidays:");
  assert.doesNotMatch(JSON.stringify(r), /sticky|<i>|<em>/i);
});
t("video url override must be https", () => { assert.equal(homeHolidaysRecord({ HOME_HOLIDAYS_VIDEO_URL: "http://x/y.mp4" }).videoSrc.startsWith("https://"), true); assert.equal(homeHolidaysRecord({ HOME_HOLIDAYS_VIDEO_URL: "https://x.test/y.mp4" }).videoSrc, "https://x.test/y.mp4"); });
t("chatbot catalog: nothing before go-live, entry after", () => { assert.equal(homeHolidaysCatalogEntry({}, GO - 1), null); const e = homeHolidaysCatalogEntry({}, GO); assert.equal(e.slug, "home-for-the-holidays"); assert.deepEqual(e.categories, ["Energy + Frequency", "Mind + Body"]); });
import { activationCatalog, appendActivationLinks } from "../lib/codeChat.js";
t("chatbot: no link before go-live, links after (HOME_HOLIDAYS_GO_LIVE override on the server clock)", () => {
  const before = process.env.HOME_HOLIDAYS_GO_LIVE;
  process.env.HOME_HOLIDAYS_GO_LIVE = "2099-01-01T00:00:00Z";
  assert.equal(activationCatalog().some((a) => a.slug === "home-for-the-holidays"), false);
  assert.doesNotMatch(appendActivationLinks("Try Home for the Holidays."), /#activation-home-for-the-holidays/);
  process.env.HOME_HOLIDAYS_GO_LIVE = "2020-01-01T00:00:00Z";
  assert.equal(activationCatalog().some((a) => a.slug === "home-for-the-holidays"), true);
  assert.match(appendActivationLinks("Try Home for the Holidays."), /#activation-home-for-the-holidays/);
  if (before === undefined) delete process.env.HOME_HOLIDAYS_GO_LIVE; else process.env.HOME_HOLIDAYS_GO_LIVE = before;
});
console.log(n, "passed");
