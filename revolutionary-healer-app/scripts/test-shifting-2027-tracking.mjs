// Usage tracker for the Shifting into 2027 Experience: series card taps and Day 1/2/3 item taps.
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { validateActivityEvent } from "../lib/activity.js";
const ids = () => ({ eventId: crypto.randomUUID(), deviceId: crypto.randomUUID() });
for (const source of ["home-cover", "home-new", "activations-new"]) {
    const r = validateActivityEvent({ ...ids(), event: "shifting_2027_card_tap", source });
    assert.equal(r.error, undefined, source);
    assert.equal(r.value.source, source);
}
assert.equal(validateActivityEvent({ ...ids(), event: "shifting_2027_card_tap", source: "elsewhere" }).error, "Invalid series source.");
for (const item of ["d1", "d2", "d3"]) {
    const r = validateActivityEvent({ ...ids(), event: "shifting_2027_item_tap", item });
    assert.equal(r.error, undefined, item);
    assert.equal(r.value.item, item);
}
assert.equal(validateActivityEvent({ ...ids(), event: "shifting_2027_item_tap", item: "d4" }).error, "Invalid series item.");
console.log("shifting 2027 tracking ok");
