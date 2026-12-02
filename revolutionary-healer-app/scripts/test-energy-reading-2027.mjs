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

console.log("test-energy-reading-2027: ok");
