// node scripts/test-features.mjs -- per-feature "list" switches (lib/features.js).
import assert from "node:assert/strict";
import { featureAllowed, featuresFor } from "../lib/features.js";
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok", name); };
const L = { CODE_PULL: "list", CODE_PULL_ALLOWLIST: "rachaelsbutterflyeffect@gmail.com, rachael.ball08@gmail.com", TESTER_EMAILS: "x@example.com", UI_REFRESH: "on" };
t("missing = off", () => assert.equal(featureAllowed("CODE_PULL", "rachaelsbutterflyeffect@gmail.com", {}), false));
t("on: any signed-in member", () => assert.equal(featureAllowed("CODE_PULL", "a@b.com", { CODE_PULL: "on" }), true));
t("on: no email / not an email = off", () => { assert.equal(featureAllowed("CODE_PULL", "", { CODE_PULL: "on" }), false); assert.equal(featureAllowed("CODE_PULL", "nobody", { CODE_PULL: "on" }), false); });
t("unknown mode = off", () => assert.equal(featureAllowed("CODE_PULL", "rachael.ball08@gmail.com", { CODE_PULL: "yes", CODE_PULL_ALLOWLIST: "rachael.ball08@gmail.com" }), false));
t("featuresFor all on", () => assert.deepEqual(featuresFor("member@example.com", { CODE_PULL: "on", HOME_CHECKIN: "on", SAVE_SECTIONS: "on", METHOD_TRACKING: "on", CODE_SHIFTS: "on", FEATURED_EVENT: "on", MEMBER_LAYOUT_V5: "on" }), { codePull: true, homeCheckin: true, codeShifts: true, saveSections: true, methodTracking: true, featuredEvent: true, memberLayoutV5: true, shifting2027: false, myRevolution: false }));
t("list: Rachael", () => assert.equal(featureAllowed("CODE_PULL", " RachaelsButterflyEffect@gmail.com", L), true));
t("list: Ray", () => assert.equal(featureAllowed("CODE_PULL", "rachael.ball08@gmail.com", L), true));
t("list: tester not on list", () => assert.equal(featureAllowed("CODE_PULL", "x@example.com", L), false));
t("list: gapqa alias", () => assert.equal(featureAllowed("CODE_PULL", "rachaelsbutterflyeffect+gapqa1@gmail.com", L), false));
t("featuresFor shape", () => assert.deepEqual(featuresFor("rachael.ball08@gmail.com", L), { codePull: true, homeCheckin: false, codeShifts: false, saveSections: false, methodTracking: false, featuredEvent: false, memberLayoutV5: false, shifting2027: false, myRevolution: false }));
const C = { ...L, HOME_CHECKIN: "list", HOME_CHECKIN_ALLOWLIST: "rachael.ball08@gmail.com" };
t("homeCheckin is its own switch", () => assert.deepEqual(featuresFor("rachaelsbutterflyeffect@gmail.com", C), { codePull: true, homeCheckin: false, codeShifts: false, saveSections: false, methodTracking: false, featuredEvent: false, memberLayoutV5: false, shifting2027: false, myRevolution: false }));
t("homeCheckin: Ray", () => assert.equal(featuresFor("rachael.ball08@gmail.com", C).homeCheckin, true));
const S = { ...L, CODE_SHIFTS: "list", CODE_SHIFTS_ALLOWLIST: "rachaelsbutterflyeffect@gmail.com,rachael.ball08@gmail.com" };
t("codeShifts: own switch", () => assert.equal(featureAllowed("CODE_SHIFTS", "rachael.ball08@gmail.com", L), false));
t("codeShifts: Rachael + Ray only", () => { assert.equal(featureAllowed("CODE_SHIFTS", "rachaelsbutterflyeffect@gmail.com", S), true); assert.equal(featureAllowed("CODE_SHIFTS", "rachael.ball08@gmail.com", S), true); assert.equal(featureAllowed("CODE_SHIFTS", "x@example.com", S), false); });
t("codeShifts: on = everyone, even with empty allowlist", () => assert.equal(featureAllowed("CODE_SHIFTS", "x@example.com", { CODE_SHIFTS: "on", CODE_SHIFTS_ALLOWLIST: "" }), true));
t("saveSections / methodTracking: own switches, list only", () => { const E = { ...L, SAVE_SECTIONS: "list", SAVE_SECTIONS_ALLOWLIST: "rachael.ball08@gmail.com", METHOD_TRACKING: "off", METHOD_TRACKING_ALLOWLIST: "rachael.ball08@gmail.com" }; assert.equal(featureAllowed("SAVE_SECTIONS", "rachael.ball08@gmail.com", E), true); assert.equal(featureAllowed("SAVE_SECTIONS", "x@example.com", E), false); assert.equal(featureAllowed("METHOD_TRACKING", "rachael.ball08@gmail.com", E), false); });
t("featuredEvent: own switch, list only", () => { const F = { ...L, FEATURED_EVENT: "list", FEATURED_EVENT_ALLOWLIST: "rachaelsbutterflyeffect@gmail.com,rachael.ball08@gmail.com" }; assert.equal(featureAllowed("FEATURED_EVENT", "rachaelsbutterflyeffect@gmail.com", F), true); assert.equal(featureAllowed("FEATURED_EVENT", "rachael.ball08@gmail.com", F), true); assert.equal(featureAllowed("FEATURED_EVENT", "x@example.com", F), false); assert.equal(featureAllowed("FEATURED_EVENT", "rachael.ball08@gmail.com", L), false); assert.equal(featureAllowed("FEATURED_EVENT", "x@example.com", { FEATURED_EVENT: "on", FEATURED_EVENT_ALLOWLIST: "rachael.ball08@gmail.com" }), true); });
const V = { MEMBER_LAYOUT_V5: "list", MEMBER_LAYOUT_V5_ALLOWLIST: "rachaelsbutterflyeffect+gapqa5@gmail.com, rachaelsbutterflyeffect@gmail.com, rachael.ball08@gmail.com" };
t("memberLayoutV5 off by default", () => assert.equal(featureAllowed("MEMBER_LAYOUT_V5", "rachaelsbutterflyeffect+gapqa5@gmail.com", {}), false));
t("memberLayoutV5 on is every member", () => { assert.equal(featureAllowed("MEMBER_LAYOUT_V5", "member@example.com", { MEMBER_LAYOUT_V5: "on" }), true); assert.equal(featureAllowed("MEMBER_LAYOUT_V5", "member@example.com", V), false); });
t("memberLayoutV5 list is the QA allowlist only", () => { assert.equal(featureAllowed("MEMBER_LAYOUT_V5", "rachaelsbutterflyeffect+gapqa5@gmail.com", V), true); assert.equal(featureAllowed("MEMBER_LAYOUT_V5", " RachaelsButterflyEffect@gmail.com ", V), true); assert.equal(featureAllowed("MEMBER_LAYOUT_V5", "rachael.ball08@gmail.com", V), true); assert.equal(featureAllowed("MEMBER_LAYOUT_V5", "someone@example.com", V), false); assert.equal(featureAllowed("MEMBER_LAYOUT_V5", "rachaelsbutterflyeffect+gapqa1@gmail.com", V), false); });
t("shifting2027: own switch, list is Rachael + Ray only; on = everyone", () => { const E = { SHIFTING_2027_EXPERIENCE: "list", SHIFTING_2027_EXPERIENCE_ALLOWLIST: "rachaelsbutterflyeffect@gmail.com, rachael.ball08@gmail.com" }; assert.equal(featureAllowed("SHIFTING_2027_EXPERIENCE", "rachaelsbutterflyeffect@gmail.com", {}), false); assert.equal(featureAllowed("SHIFTING_2027_EXPERIENCE", "RachaelsButterflyEffect@gmail.com", E), true); assert.equal(featureAllowed("SHIFTING_2027_EXPERIENCE", "rachael.ball08@gmail.com", E), true); assert.equal(featureAllowed("SHIFTING_2027_EXPERIENCE", "member@example.com", E), false); assert.equal(featureAllowed("SHIFTING_2027_EXPERIENCE", "member@example.com", { SHIFTING_2027_EXPERIENCE: "on" }), true); });
console.log(n, "passed");

// My Revolution (Dec 11 2026): MY_REVOLUTION_ASSESSMENT=list with Rachael's two logins only.
const MR = { MY_REVOLUTION_ASSESSMENT: "list", MY_REVOLUTION_ASSESSMENT_ALLOWLIST: "rachaelsbutterflyeffect@gmail.com, rachael.ball08@gmail.com" };
t("myRevolution off by default", () => { assert.equal(featureAllowed("MY_REVOLUTION_ASSESSMENT", "rachaelsbutterflyeffect@gmail.com", {}), false); assert.equal(featuresFor("rachaelsbutterflyeffect@gmail.com", {}).myRevolution, false); });
t("myRevolution list: Rachael and Ray only", () => {
  assert.equal(featuresFor(" RachaelsButterflyEffect@gmail.com ", MR).myRevolution, true);
  assert.equal(featuresFor("rachael.ball08@gmail.com", MR).myRevolution, true);
  for (const e of ["someone@example.com", "rachaelsbutterflyeffect+gapqa5@gmail.com", "", "nobody"]) assert.equal(featuresFor(e, MR).myRevolution, false);
});
t("myRevolution off turns it off for both", () => assert.equal(featuresFor("rachaelsbutterflyeffect@gmail.com", { ...MR, MY_REVOLUTION_ASSESSMENT: "off" }).myRevolution, false));
