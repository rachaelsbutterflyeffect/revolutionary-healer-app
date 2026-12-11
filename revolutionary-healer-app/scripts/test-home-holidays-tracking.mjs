// Usage tracker for Home for the Holidays: card taps by entry point. Opens and plays are the normal activation events.
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { createRequire } from "node:module";
import { validateActivityEvent } from "../lib/activity.js";
const ids = () => ({ eventId: crypto.randomUUID(), deviceId: crypto.randomUUID() });
for (const source of ["home-new", "activations-new", "library"]) {
  const r = validateActivityEvent({ ...ids(), event: "home_holidays_card_tap", source });
  assert.equal(r.error, undefined); assert.equal(r.value.source, source);
}
assert.equal(validateActivityEvent({ ...ids(), event: "home_holidays_card_tap", source: "elsewhere" }).error, "Invalid holidays source.");
assert.equal(validateActivityEvent({ ...ids(), event: "home_holidays_card_tap" }).error, "Invalid holidays source.");
const open = validateActivityEvent({ ...ids(), event: "activation_open", slug: "home-for-the-holidays", entry: "detail" });
assert.equal(open.error, undefined); assert.equal(open.value.slug, "home-for-the-holidays");
const play = validateActivityEvent({ ...ids(), event: "activation_play", playId: crypto.randomUUID(), slug: "home-for-the-holidays", state: "start", listenedSeconds: 0, durationSeconds: 834.7 });
assert.equal(play.error, undefined);
const { createClient } = createRequire(import.meta.url)("../public/rh-activity.js");
assert.ok(createClient);
console.log("home holidays tracking ok");
