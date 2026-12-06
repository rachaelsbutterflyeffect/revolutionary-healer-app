// 2027 Energy Reading home card: approved graphic is the tappable card,
// skip-opt-in reading (real content), silent view/tap tracker.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { buildOwnerReport, stampActivity, validateActivityEvent } from "../lib/activity.js";

const root = new URL("../", import.meta.url);
const require = createRequire(import.meta.url);
const { createClient } = require("../public/rh-activity.js");
function read(rel) { return fs.readFileSync(new URL(rel, root), "utf8"); }

const refresh = read("public/app-refresh.html");
const classic = read("public/app.html");
const css = read("public/er2027-home.css");
const js = read("public/er2027-home.js");
const layout = read("public/layout-v5.css");
const reading = read("public/energy-reading-2027.html");
const clientSrc = read("public/rh-activity.js");
const alt = "A free gift for you. 2027. See what's coming for you next year and how to step into your highest timeline. Open your personalized reading. Rachael stands in golden light.";

assert.equal(fs.existsSync(new URL("public/images/er2027-home.webp", root)), true);
assert.equal(fs.existsSync(new URL("public/images/er2027-home.jpg", root)), true);
assert.ok(fs.statSync(new URL("public/images/er2027-home.webp", root)).size < 200000);
assert.ok(fs.statSync(new URL("public/images/er2027-home.jpg", root)).size < 300000);

for (const html of [refresh, classic]) {
  assert.match(html, /id="er2027-home"/);
  assert.match(html, /id="er2027-open"/);
  assert.match(html, /class="er2027-card" id="er2027-open"/);
  const open = html.indexOf('id="er2027-open"');
  const openEnd = html.indexOf("</button>", open);
  const btn = html.slice(open, openEnd);
  assert.match(btn, /<span class="new-badge">NEW<\/span>/);
  assert.match(btn, /<picture>/);
  assert.ok(btn.indexOf("new-badge") < btn.indexOf("<picture>"));
  assert.match(html, /href="\/er2027-home\.css"/);
  assert.match(html, /src="\/er2027-home\.js"/);
  assert.match(html, /srcset="\/images\/er2027-home\.webp"/);
  assert.match(html, /src="\/images\/er2027-home\.jpg"/);
  assert.match(html, /width="1280"/);
  assert.match(html, /height="720"/);
  assert.ok(html.includes(`alt="${alt}"`));
  // Visible copy lives in the graphic. Do not repeat it in the markup.
  assert.equal(html.includes("A gift for you"), false);
  assert.equal(html.includes("Your Energy Reading is here"), false);
  assert.equal(html.includes("Open yours"), false);
  assert.equal(html.includes("er2027-kicker"), false);
  assert.equal(html.includes("er2027-year"), false);
  assert.equal(html.includes("er2027-reveal"), false);
  assert.equal(html.includes("energy_reading_2027_view"), false);
  assert.equal(html.includes("energy_reading_2027_tap"), false);
  const start = html.indexOf('id="er2027-home"');
  const end = html.indexOf("</section>", start);
  const card = html.slice(start, end);
  assert.equal(/font-style:\s*italic/i.test(card), false);
}

assert.match(refresh, /class="rf-hero"/);
const newAt = refresh.indexOf('class="mlv5-new');
const newEnd = refresh.indexOf("</section>", newAt);
const cardAt = refresh.indexOf('id="er2027-home"');
const doorsAt = refresh.indexOf('class="mlv5-doors-sec');
const heroAt = refresh.indexOf('class="rf-hero"');
assert.ok(newAt > 0 && newEnd > newAt && cardAt > newEnd && cardAt < doorsAt && cardAt < heroAt, "card should sit directly under the New section, before Your doors");
assert.ok(!refresh.slice(newAt, newEnd).includes('id="er2027-home"'), "card stays a sibling under New, so classic home can still show it");

assert.match(layout, /#rf-home > \.mlv5-new \{ order: 6; \}/);
assert.match(layout, /#rf-home > \.er2027-home \{ order: 7; \}/);
assert.match(layout, /#rf-home > \.mlv5-doors-sec \{ order: 8; \}/);
assert.match(css, /margin:\s*8px 0 0/);

assert.match(css, /font-style:\s*normal/);
assert.equal(/font-style:\s*italic/.test(css), false);
assert.match(css, /#e8c873/i);
assert.equal(/purple|#7c|#6b4|#5c3|brown|#8b45|#7a4|#6a3|#a9997f|#8c8272|#3a342b|#1b1815|#221e19|#121110/i.test(css), false);
assert.match(css, /prefers-reduced-motion:\s*reduce/);
assert.match(css, /aspect-ratio:\s*16\s*\/\s*9/);
assert.match(css, /cursor:\s*pointer/);
assert.match(css, /\.er2027-card \.new-badge/);
assert.equal(css.includes("er2027-pulse"), false);
assert.equal(css.includes("er2027-sweep"), false);
assert.equal(css.includes("er2027-twinkle"), false);
assert.equal(css.includes("er2027-reveal"), false);

assert.match(js, /energy-reading-2027\.html/);
assert.match(js, /optin=done/);
assert.match(js, /from=app/);
assert.match(js, /energyReading2027View/);
assert.match(js, /energyReading2027Tap/);
assert.equal(js.includes("energy_reading_2027_view"), false);
assert.equal(js.includes("energy_reading_2027_tap"), false);
assert.equal(js.includes("er2027-reveal"), false);

assert.match(reading, /Your 2027 Energy Reading/);
assert.match(reading, /id="ground"/);
assert.match(reading, /id="rings"/);
assert.match(reading, /id="reading"/);
assert.match(reading, /from-kajabi/);
assert.match(reading, /from-app/);
assert.match(reading, /q\.get\("from"\)==="app"/);
assert.match(reading, /id="er2027-home-back"/);
assert.match(reading, /← Home/);
assert.match(reading, /BOOKING_URL/);
assert.match(reading, /tcwMWNz4/);
assert.match(reading, /Personal 2027 Reading/);
assert.equal(/lorem ipsum|\[placeholder\]|TODO: write the reading/i.test(reading), false);

assert.match(clientSrc, /energyReading2027View:/);
assert.match(clientSrc, /energyReading2027Tap:/);
assert.match(clientSrc, /energy_reading_2027_view/);
assert.match(clientSrc, /energy_reading_2027_tap/);
assert.match(clientSrc, /screen === "home"/);

const device = "00000000-0000-4000-8000-000000000001";
const seen = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000021", deviceId: device, event: "energy_reading_2027_view" });
assert.equal(seen.error, undefined);
assert.equal(seen.value.event, "energy_reading_2027_view");
const tapped = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000022", deviceId: device, event: "energy_reading_2027_tap" });
assert.equal(tapped.value.event, "energy_reading_2027_tap");

const rows = [seen.value, tapped.value].map((value, i) => stampActivity(value, {
  now: Date.parse("2026-12-01T20:00:00Z") + i,
  email: "member@example.com",
  verified: true,
}));
const report = buildOwnerReport(rows, { now: Date.parse("2026-12-02T15:00:00Z") });
assert.equal(report.energyReading2027.views, 1);
assert.equal(report.energyReading2027.taps, 1);

const queued = [];
const clock = { t: Date.parse("2026-12-01T20:00:00Z") };
const activity = createClient({
  deviceId: device,
  now: () => clock.t,
  schedule: () => 1,
  send: (events) => { queued.push(...events); return Promise.resolve(); },
});
activity.energyReading2027View();
clock.t += 400;
activity.energyReading2027Tap();
assert.deepEqual(queued.map((row) => row.event), ["energy_reading_2027_view", "energy_reading_2027_tap"]);

assert.match(reading, /src="\/rh-activity\.js"/);
assert.match(reading, /function trackEr/);
assert.match(reading, /energyReading2027Open/);
assert.match(reading, /energyReading2027Ground/);
assert.match(reading, /energyReading2027Ring/);
assert.match(reading, /energyReading2027Part/);
assert.match(reading, /energyReading2027Seal/);
assert.match(reading, /energyReading2027BundleView/);
assert.match(reading, /energyReading2027BundleTap/);
assert.match(reading, /energyReading2027HomeTap/);
assert.match(reading, /data-er-part/);
assert.match(reading, /The Shifting into 2027 Bundle/);
assert.match(reading, /offers\/rkwoQv2s\/checkout/);
// Tracking must stay silent: checkout navigation stays a normal link.
assert.match(reading, /hbtn\.addEventListener\("click",\(\)=>trackEr\("energyReading2027BundleTap"\)\)/);
assert.doesNotMatch(reading, /preventDefault\(\)[^;]{0,80}checkout/i);
assert.doesNotMatch(reading, /id="emailMe"/);
assert.doesNotMatch(reading, /btn\.id="seal"/);
assert.doesNotMatch(reading, /Book my 2027 Timeline Reading/);
assert.doesNotMatch(reading, /Preview mockup/);
assert.doesNotMatch(reading, /ER_PREVIEW/);
assert.match(reading, /src="\/rh-activity\.js"/);

assert.match(clientSrc, /energyReading2027Open:/);
assert.match(clientSrc, /energyReading2027BundleView:/);
assert.match(clientSrc, /energyReading2027BundleTap:/);
assert.match(clientSrc, /energy_reading_2027_open/);
assert.match(clientSrc, /energy_reading_2027_offer_click/);
assert.match(clientSrc, /energy_reading_2027_bundle_view/);
assert.match(clientSrc, /energy_reading_2027_bundle_tap/);
assert.match(clientSrc, /function energyReadingPage/);
assert.match(clientSrc, /readingPage/);
assert.match(clientSrc, /energy-reading-2027/);

const open = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000023", deviceId: device, event: "energy_reading_2027_open" });
const ground = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000024", deviceId: device, event: "energy_reading_2027_ground" });
const ring = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000025", deviceId: device, event: "energy_reading_2027_ring", step: "name" });
const part = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000026", deviceId: device, event: "energy_reading_2027_part", step: "expansion" });
const seal = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000027", deviceId: device, event: "energy_reading_2027_seal" });
const offer = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000028", deviceId: device, event: "energy_reading_2027_offer_click" });
const email = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000029", deviceId: device, event: "energy_reading_2027_email_tap" });
const home = validateActivityEvent({ eventId: "00000000-0000-4000-8000-00000000002a", deviceId: device, event: "energy_reading_2027_home_tap" });
const bundleView = validateActivityEvent({ eventId: "00000000-0000-4000-8000-00000000002c", deviceId: device, event: "energy_reading_2027_bundle_view" });
const bundleTap = validateActivityEvent({ eventId: "00000000-0000-4000-8000-00000000002d", deviceId: device, event: "energy_reading_2027_bundle_tap" });
assert.equal(open.error, undefined);
assert.equal(bundleView.error, undefined);
assert.equal(bundleTap.value.event, "energy_reading_2027_bundle_tap");
assert.equal(ring.value.step, "name");
assert.equal(part.value.step, "expansion");
assert.equal(validateActivityEvent({ eventId: "00000000-0000-4000-8000-00000000002b", deviceId: device, event: "energy_reading_2027_ring", step: "unknown" }).error, "Invalid reading ring.");

const funnelRows = [open, ground, ring, part, seal, offer, email, home, bundleView, bundleTap].map((row, i) => stampActivity(row.value, {
  now: Date.parse("2026-12-01T20:00:00Z") + 10 + i,
  email: "member@example.com",
  verified: true,
}));
const funnel = buildOwnerReport([...rows, ...funnelRows], { now: Date.parse("2026-12-02T15:00:00Z") });
assert.equal(funnel.energyReading2027.opens, 1);
assert.equal(funnel.energyReading2027.grounds, 1);
assert.equal(funnel.energyReading2027.ringName, 1);
assert.equal(funnel.energyReading2027.partExpansion, 1);
assert.equal(funnel.energyReading2027.seals, 1);
assert.equal(funnel.energyReading2027.offerClicks, 1);
assert.equal(funnel.energyReading2027.emailTaps, 1);
assert.equal(funnel.energyReading2027.homeTaps, 1);
assert.equal(funnel.energyReading2027.bundleViews, 1);
assert.equal(funnel.energyReading2027.bundleTaps, 1);
assert.equal(funnel.offerClicks.byEvent.energy_reading_2027_offer_click.clicks, 1);

queued.length = 0;
clock.t += 400;
activity.energyReading2027Open();
clock.t += 400;
activity.energyReading2027Ground();
clock.t += 400;
activity.energyReading2027Ring("name");
clock.t += 400;
activity.energyReading2027Ring("time");
clock.t += 400;
activity.energyReading2027Ring("location");
clock.t += 400;
activity.energyReading2027Part("personal");
clock.t += 400;
activity.energyReading2027Part("growth");
clock.t += 400;
activity.energyReading2027Part("expansion");
clock.t += 400;
activity.energyReading2027Seal();
clock.t += 400;
activity.energyReading2027OfferClick();
clock.t += 400;
activity.energyReading2027EmailTap();
clock.t += 400;
activity.energyReading2027HomeTap();
clock.t += 400;
activity.energyReading2027BundleView();
clock.t += 400;
activity.energyReading2027BundleTap();
assert.deepEqual(queued.map((row) => row.event + (row.step ? ":" + row.step : "")), [
  "energy_reading_2027_open",
  "energy_reading_2027_ground",
  "energy_reading_2027_ring:name",
  "energy_reading_2027_ring:time",
  "energy_reading_2027_ring:location",
  "energy_reading_2027_part:personal",
  "energy_reading_2027_part:growth",
  "energy_reading_2027_part:expansion",
  "energy_reading_2027_seal",
  "energy_reading_2027_offer_click",
  "energy_reading_2027_email_tap",
  "energy_reading_2027_home_tap",
  "energy_reading_2027_bundle_view",
  "energy_reading_2027_bundle_tap",
]);

console.log("test-energy-reading-2027: ok");
