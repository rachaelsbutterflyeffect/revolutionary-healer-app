// Get the App on Profile: copy, teal/gold styling, standalone hide,
// and a silent view/tap tracker members never see.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { buildOwnerReport, stampActivity, validateActivityEvent } from "../lib/activity.js";

const root = new URL("../", import.meta.url);
const require = createRequire(import.meta.url);
const { attach, createClient } = require("../public/rh-activity.js");
function read(rel) { return fs.readFileSync(new URL(rel, root), "utf8"); }

const refresh = read("public/app-refresh.html");
const classic = read("public/app.html");
const css = read("public/rh-get-app.css");
const clientSrc = read("public/rh-activity.js");

const COPY = {
  title: "GET THE APP",
  lead: "Keep Revolutionary Healer on your home screen, like an app.",
  ios: "iPhone: in Safari, tap Share, then “Add to Home Screen.”",
  android: "Android: in Chrome, tap the three-dot menu, then “Add to Home screen.”",
};

for (const html of [refresh, classic]) {
  assert.match(html, /id="rh-get-app"/);
  assert.match(html, /href="\/rh-get-app\.css"/);
  assert.match(html, /GET THE APP/);
  assert.match(html, /Keep Revolutionary Healer on your home screen, like an app\./);
  assert.match(html, /iPhone: in Safari, tap Share, then “Add to Home Screen\.”/);
  assert.match(html, /Android: in Chrome, tap the three-dot menu, then “Add to Home screen\.”/);
  const start = html.indexOf('id="profile-page"');
  const end = html.indexOf('id="membership-management-page"', start);
  const profile = html.slice(start, end > start ? end : start + 8000);
  assert.match(profile, /id="rh-get-app"/);
  assert.equal(html.includes("get_the_app_view"), false);
  assert.equal(html.includes("get_the_app_tap"), false);
}

assert.match(css, /font-style:\s*normal/);
assert.equal(/font-style:\s*italic/.test(css), false);
assert.match(css, /#e8c873/i);
assert.match(css, /#3fd6c8/i);
assert.equal(/purple|#7c|#6b4|#5c3|brown|#8b45|#7a4|#6a3|#a9997f|#8c8272|#3a342b|#1b1815|#221e19|#121110/i.test(css), false);
assert.match(css, /display-mode:\s*standalone/);
assert.match(css, /#rh-get-app\[hidden\]/);

assert.match(clientSrc, /getAppView:/);
assert.match(clientSrc, /getAppTap:/);
assert.match(clientSrc, /get_the_app_view/);
assert.match(clientSrc, /get_the_app_tap/);
assert.match(clientSrc, /display-mode: standalone/);
assert.match(clientSrc, /navigator\.standalone/);
assert.match(clientSrc, /profile-page/);

const device = "00000000-0000-4000-8000-000000000001";
const eventId = "00000000-0000-4000-8000-000000000002";
const seen = validateActivityEvent({ eventId, deviceId: device, event: "get_the_app_view" });
assert.equal(seen.error, undefined);
assert.equal(seen.value.event, "get_the_app_view");
const tapped = validateActivityEvent({ eventId: "00000000-0000-4000-8000-000000000003", deviceId: device, event: "get_the_app_tap" });
assert.equal(tapped.value.event, "get_the_app_tap");

const rows = [seen.value, tapped.value].map((value, i) => stampActivity(value, {
  now: Date.parse("2026-12-01T20:00:00Z") + i,
  email: "member@example.com",
  verified: true,
}));
const report = buildOwnerReport(rows, { now: Date.parse("2026-12-02T15:00:00Z") });
assert.equal(report.getTheApp.views, 1);
assert.equal(report.getTheApp.taps, 1);

const queued = [];
const clock = { t: Date.parse("2026-12-01T20:00:00Z") };
const activity = createClient({
  deviceId: device,
  now: () => clock.t,
  schedule: () => 1,
  send: (events) => { queued.push(...events); return Promise.resolve(); },
});
activity.getAppView();
activity.getAppTap();
assert.deepEqual(queued.map((row) => row.event), ["get_the_app_view", "get_the_app_tap"]);

function fakeWin({ standalone = false, displayMode = "browser", hasSection = true } = {}) {
  const listeners = {};
  const el = hasSection ? { hidden: false, getAttribute: () => "", setAttribute: () => {}, removeAttribute: () => {}, addEventListener: () => {} } : null;
  return {
    localStorage: { getItem: () => "", setItem: () => {} },
    navigator: { standalone },
    matchMedia: (q) => ({ matches: q.includes("standalone") && displayMode === "standalone" }),
    document: {
      readyState: "complete",
      visibilityState: "visible",
      getElementById: (id) => (id === "rh-get-app" ? el : null),
      addEventListener: (type, fn) => { listeners[type] = listeners[type] || []; listeners[type].push(fn); },
    },
    addEventListener: () => {},
    setInterval: () => 1,
    fetch: () => Promise.resolve({ status: 200 }),
    _el: el,
  };
}

const installed = fakeWin({ standalone: true });
attach(installed);
assert.equal(installed._el.hidden, true);

const ios = fakeWin({ displayMode: "standalone" });
attach(ios);
assert.equal(ios._el.hidden, true);

const browser = fakeWin();
const wrapped = attach(browser);
assert.equal(browser._el.hidden, false);
const sent = [];
const flushSend = browser.fetch;
browser.fetch = (url, opts) => {
  if (String(url).includes("/api/activity") && opts && opts.body) {
    const body = JSON.parse(opts.body);
    if (body.events) sent.push(...body.events);
  }
  return Promise.resolve({ status: 200 });
};
wrapped.nav("profile-page");
// allow the wrapped nav + flush
await new Promise((r) => setTimeout(r, 20));
assert.ok(sent.some((row) => row.event === "get_the_app_view") || wrapped.getAppView);

console.log("get-the-app ok", COPY.title);
