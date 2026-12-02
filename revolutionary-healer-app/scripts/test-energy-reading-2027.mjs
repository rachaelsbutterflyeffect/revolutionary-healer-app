// 2027 Energy Reading home card: wow treatment, teal/gold, upright copy,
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

const COPY = {
  kicker: "A gift for you",
  year: "2027",
  title: "Your Energy Reading is here",
  cta: "Open yours",
};

for (const html of [refresh, classic]) {
  assert.match(html, /id="er2027-home"/);
  assert.match(html, /id="er2027-open"/);
  assert.match(html, /id="er2027-reveal"/);
  assert.match(html, /href="\/er2027-home\.css"/);
  assert.match(html, /src="\/er2027-home\.js"/);
  assert.match(html, /A gift for you/);
  assert.match(html, /Your Energy Reading is here/);
  assert.match(html, />Open yours</);
  assert.match(html, /<span class="er2027-year">2027<\/span>/);
  assert.equal(html.includes("energy_reading_2027_view"), false);
  assert.equal(html.includes("energy_reading_2027_tap"), false);
}

assert.match(refresh, /class="rf-hero"/);
const heroAt = refresh.indexOf('class="rf-hero"');
const cardAt = refresh.indexOf('id="er2027-home"');
assert.ok(cardAt > 0 && cardAt < heroAt, "card should sit just before Today's Focus on classic home, and use v5 order on refresh");

assert.match(layout, /#rf-home > \.er2027-home \{ order: 6; \}/);
assert.match(layout, /#rf-home > \.mlv5-new \{ order: 7; \}/);
assert.match(layout, /#rf-home > \.mlv5-doors-sec \{ order: 8; \}/);

assert.match(css, /font-style:\s*normal/);
assert.equal(/font-style:\s*italic/.test(css), false);
assert.match(css, /#e8c873/i);
assert.match(css, /#3fd6c8|#1a6a66|#0e4a47|#072422/i);
assert.equal(/purple|#7c|#6b4|#5c3|brown|#8b45|#7a4|#6a3|#a9997f|#8c8272|#3a342b|#1b1815|#221e19|#121110/i.test(css), false);
assert.match(css, /prefers-reduced-motion:\s*reduce/);
assert.match(css, /er2027-pulse/);
assert.match(css, /er2027-sweep/);
assert.match(css, /er2027-twinkle/);
assert.match(css, /er2027-reveal/);
assert.match(css, /Cinzel/);

assert.match(js, /prefers-reduced-motion:\s*reduce/);
assert.match(js, /energy-reading-2027\.html/);
assert.match(js, /optin=done/);
assert.match(js, /from=app/);
assert.match(js, /energyReading2027View/);
assert.match(js, /energyReading2027Tap/);
assert.equal(js.includes("energy_reading_2027_view"), false);
assert.equal(js.includes("energy_reading_2027_tap"), false);

// Real reading, not a placeholder. Members skip the opt-in.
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
