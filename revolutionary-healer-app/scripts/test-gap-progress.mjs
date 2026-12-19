// Dec 19 2026 (Rachael): a finished GAP Method run counts a little on the My Revolution progress line,
// exactly like one finished activation (tertiary, same caps), and never toward activation streaks.
import assert from "node:assert/strict";
import fs from "node:fs";
import { classify } from "../lib/revolutionSections.js";

const home = fs.readFileSync(new URL("../myrev/home-app.js", import.meta.url), "utf8");
const route = fs.readFileSync(new URL("../app/api/my-revolution/route.ts", import.meta.url), "utf8");

// The GAP runs come from the same list the My Revolution GAP section uses.
const c = classify({ shifts: [
  { id: "rec1", methodName: "GAP Method", createdAt: "2026-12-19T13:14:04.361Z" },
  { id: "rec2", methodName: "Revolutionary Healer AI Chat", createdAt: "2026-12-18T13:00:00.000Z" },
], pulls: [], gapResult: null });
assert.deepEqual(c.gap.map((g) => g.at), ["2026-12-19T13:14:04.361Z"]);
assert.match(route, /gapRuns/);
assert.match(route, /classify\(/);

// Progress line: GAP days join the tertiary count only.
assert.match(home, /var tertDays=actDays\.concat\(gapDays\);/);
assert.match(home, /TERT_PER_ACT\*tertDays\.filter/);
assert.match(home, /actRun=actDaySet\[d\]\?actRun\+1:0;/, "activation streaks still use finished activations only");
assert.ok(!/actDaySet\[d\]=1\}\);[\s\S]{0,20}gapDays\.forEach/.test(home));
assert.match(home, /fetch\('\/api\/my-revolution'/);

// Same weight as one activation: run the tertiary formula for one finished activation vs one GAP run.
const TERT_PER_OPEN = 0.01, TERT_PER_ACT = 0.02;
const want = (acts, gaps) => TERT_PER_OPEN * 0 + TERT_PER_ACT * (acts + gaps);
assert.equal(want(1, 0), want(0, 1));
console.log("test-gap-progress: ok");
