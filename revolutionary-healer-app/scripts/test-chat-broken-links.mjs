// Dec 19 2026: chatbot activation links with the address cut off ("#activation-nervous-system-") are dropped or
// swapped for the real Play button, and saved replies skip them on screen.
import assert from "node:assert/strict";
import fs from "node:fs";
import { appendActivationLinks } from "../lib/codeChat.js";

// The reply saved for the tester on Dec 19 2026 (8:16 AM ET), exactly as stored.
const dec19 = "The one already picked for you is Nervous System Recalibration. That is the one to try.\n\n[Play Nervous System Recalibration Activation](#activation-nervous-system-)\n\n[Play Nervous System Recalibration Activation](#activation-nervous-system-recalibration)\n\n[Play Nervous System Recalibration](#activation-gap-method-guardian)";
const out = appendActivationLinks(dec19);
assert.ok(!out.includes("(#activation-nervous-system-)"), "broken cut-off link is gone");
assert.equal(out.split("(#activation-nervous-system-recalibration)").length - 1, 1, "real Recalibration button kept once");
assert.ok(out.includes("(#activation-gap-method-guardian)"), "GAP Guardian button kept");

// Dec 14 2026 saved reply: broken link, correct button missing -> swapped in by its label.
const dec14 = "Before you do that, do Nervous System Recalibration.\n\n[Play Nervous System Recalibration](#activation-nervous-system-)\n\nWant me to log today's version?\n\n[Play Nervous System Recalibration](#activation-gap-method-guardian)";
const out14 = appendActivationLinks(dec14);
assert.ok(!out14.includes("(#activation-nervous-system-)"), "Dec 14 broken link is gone");

// A cut-off Expansion link with no correct button gets the real Expansion button.
const exp = appendActivationLinks("Nervous System Expansion is the listen for this.\n\n[Play Nervous System Expansion](#activation-nervous-system-)");
assert.ok(!exp.includes("(#activation-nervous-system-)"), "cut-off Expansion link gone");
assert.ok(exp.includes("(#activation-nervous-system-expansion)"), "real Expansion button added");

// A broken link whose label names nothing real is dropped.
const unk = appendActivationLinks("Try this.\n\n[Play Something Made Up](#activation-not-real-)");
assert.ok(!unk.includes("#activation-not-real-"), "unknown broken link dropped");

// Good links are unchanged.
const good = "Try Grounding.\n\n[Play Grounding Activation](#activation-grounding)";
assert.equal(appendActivationLinks(good), good);

// The refreshed app page skips unknown activation slugs when drawing saved replies.
const page = fs.readFileSync(new URL("../public/app-refresh.html", import.meta.url), "utf8");
assert.match(page, /!ACTIVATION_DETAILS\[url\.slice\('#activation-'\.length\)\]/);
console.log("test-chat-broken-links: ok");
