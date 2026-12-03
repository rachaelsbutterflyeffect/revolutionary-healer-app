// Display groups only. No Airtable and no access changes.
// Run: node scripts/test-member-groups.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { isTester } from "../lib/testers.js";
import {
    DLRH,
    FOUNDING_BETA,
    LIVING_ROOM,
    OTHERS,
    TESTERS,
    TESTER_GROUP_EMAILS,
    LIVING_ROOM_EMAILS,
    baseMemberGroup,
    countGroups,
    groupMembers,
    memberGroup,
} from "../lib/memberGroups.js";

let passed = 0;
function test(name, fn) {
    try {
        fn();
        passed++;
        console.log(`ok - ${name}`);
    } catch (err) {
        console.error(`FAIL - ${name}`);
        console.error(err);
        process.exitCode = 1;
    }
}

const row = (email, beta, dlrh) => ({
    email,
    betaStartedAt: beta ? "2026-08-19" : "",
    dlrhStartedAt: dlrh ? "2026-10-01" : "",
});

// Members table snapshot, 3 Dec 2026. 1 = date set, 0 = empty.
// bectj@hotmail.com is two rows. Access flags are not in this list.
const ROSTER = [
    ["tingwongcoaching@gmail.com", 0, 0],
    ["kanikagarg5@yahoo.co.in", 0, 0],
    ["nirashasingh@gmail.com", 1, 0],
    ["oshara@startmail.com", 0, 1],
    ["bloomingwonder@yahoo.com", 0, 1],
    ["jlandry78@gmail.com", 0, 1],
    ["kimberking555@gmail.com", 0, 1],
    ["kns4apple@gmail.com", 0, 1],
    ["kesterk4@gmail.com", 0, 1],
    ["shalom.mcespiritu@gmail.com", 0, 1],
    ["nicky.ros@gmail.com", 0, 1],
    ["nutsajokhadze86@yahoo.com", 0, 0],
    ["renisha84@yahoo.com", 0, 0],
    ["rachael.ball08@gmail.com", 0, 0],
    ["eden@neweartheden.com", 0, 1],
    ["jenniferbowring13@gmail.com", 0, 0],
    ["amaras.sanders@gmail.com", 0, 1],
    ["angelia.potter@gmail.com", 0, 0],
    ["fbnuss27@gmail.com", 0, 1],
    ["lori@iscnwt.ca", 1, 0],
    ["emily@emilykady.com", 1, 0],
    ["feliciastefan369@gmail.com", 0, 0],
    ["meretheholtet@icloud.com", 0, 0],
    ["gretzski1@hotmail.com", 0, 0],
    ["rachaelsbutterflyeffect+gapqa4@gmail.com", 0, 0],
    ["darren@drstarwynn.com", 0, 0],
    ["kim.maddox@comcast.net", 0, 1],
    ["info@wonderbywood.com", 0, 1],
    ["jen.kilpatrick1@gmail.com", 0, 0],
    ["kelle888@gmail.com", 0, 0],
    ["edgeriver@gmail.com", 0, 1],
    ["intuitivelytuned@gmail.com", 1, 0],
    ["namithababu00@gmail.com", 0, 0],
    ["jillasherman@yahoo.com", 0, 0],
    ["barrymagliarditi@gmail.com", 0, 0],
    ["lovetruthjoy6@gmail.com", 0, 1],
    ["aparoxha@gmail.com", 1, 0],
    ["veronica@thehealingprocess.health", 0, 1],
    ["ritarowe@gmail.com", 1, 0],
    ["flowering.goddess@outlook.com", 1, 0],
    ["rachaelsbutterflyeffect+gapqa@gmail.com", 0, 0],
    ["amberm3028@gmail.com", 1, 0],
    ["mediumdr51@icloud.com", 0, 0],
    ["wanganui79@gmail.com", 0, 1],
    ["rachaelsbutterflyeffect+gapqa3@gmail.com", 0, 0],
    ["elena@cleanliferealworld.com", 1, 0],
    ["kidhrdna@gmail.com", 0, 1],
    ["linleighanderson01@gmail.com", 0, 1],
    ["rachaelsbutterflyeffect+gapqa5@gmail.com", 0, 0],
    ["bectj@hotmail.com", 0, 0],
    ["rachaelsbutterflyeffect+gapqa2@gmail.com", 0, 0],
    ["windowsyl@gmail.com", 1, 0],
    ["april.tarpley@yahoo.com", 0, 1],
    ["joannrey@yahoo.com", 0, 1],
    ["lainiebeth@gmail.com", 0, 0],
    ["marib7@gmail.com", 0, 1],
    ["veronica.willms@gmail.com", 1, 0],
    ["helenav1@gmail.com", 0, 0],
    ["galjavranesevic@gmail.com", 0, 1],
    ["l.nordyke111@yahoo.com", 0, 1],
    ["ruthswhitebutterflytherapies@outlook.com", 0, 0],
    ["bectj@hotmail.com", 0, 0],
    ["gigi.k11@hotmail.com", 0, 0],
    ["cecilie@fam-hjorth.dk", 0, 0],
    ["barrialm8@gmail.com", 0, 1],
    ["rachaelsbutterflyeffect@gmail.com", 0, 0],
    ["tropicalwaterscoaching@gmail.com", 1, 0],
    ["lea.daurat13@gmail.com", 0, 0],
    ["gurps.k87@gmail.com", 1, 0],
    ["alysa.rushton@gmail.com", 0, 0],
    ["jessica.baker87@gmail.com", 0, 0],
    ["sarahashleywheeler@gmail.com", 0, 0],
].map(([email, beta, dlrh]) => row(email, beta, dlrh));

const REV_CANDIDATES = [
    "rachaelsbutterflyeffect+gapqa@gmail.com",
    "rachaelsbutterflyeffect+gapqa2@gmail.com",
    "rachaelsbutterflyeffect+gapqa3@gmail.com",
    "rachaelsbutterflyeffect+gapqa4@gmail.com",
    "rachaelsbutterflyeffect+gapqa5@gmail.com",
];

test("cohort dates still decide Founding Beta, DLRH, and Others", () => {
    assert.equal(baseMemberGroup(row("beta@example.com", 1, 0)), FOUNDING_BETA);
    assert.equal(baseMemberGroup(row("dlrh@example.com", 0, 1)), DLRH);
    assert.equal(baseMemberGroup(row("paid@example.com", 0, 0)), OTHERS);
    assert.equal(baseMemberGroup(row("both@example.com", 1, 1)), FOUNDING_BETA);
});

test("named Testers and Living Room leave Others and do not take a cohort seat", () => {
    assert.equal(memberGroup(row("rachaelsbutterflyeffect@gmail.com", 0, 0)), TESTERS);
    assert.equal(memberGroup(row("  Rachael.Ball08@gmail.com ", 0, 0)), TESTERS);
    assert.equal(memberGroup(row("sarahashleywheeler@gmail.com", 0, 0)), TESTERS);
    assert.equal(memberGroup(row("alysa.rushton@gmail.com", 0, 0)), TESTERS);
    assert.equal(memberGroup(row("gigi.k11@hotmail.com", 0, 0)), LIVING_ROOM);
    assert.equal(memberGroup(row("kanikagarg5@yahoo.co.in", 0, 0)), LIVING_ROOM);
    assert.equal(memberGroup(row("jillasherman@yahoo.com", 0, 0)), LIVING_ROOM);
    assert.equal(memberGroup(row("nirashasingh@gmail.com", 1, 0)), FOUNDING_BETA);
    assert.equal(memberGroup(row("april.tarpley@yahoo.com", 0, 1)), DLRH);
    assert.equal(memberGroup(row("jenniferbowring13@gmail.com", 0, 0)), OTHERS);
});

test("Rev's gapqa aliases stay in Others, and isTester is a separate check", () => {
    for (const email of REV_CANDIDATES) {
        assert.equal(memberGroup(row(email, 0, 0)), OTHERS, email);
        assert.equal(isTester(email, {}), true, email);
    }
    assert.equal(isTester("gigi.k11@hotmail.com", {}), false);
    assert.equal(isTester("kanikagarg5@yahoo.co.in", {}), false);
    assert.equal(isTester("jillasherman@yahoo.com", {}), false);
    assert.equal(TESTER_GROUP_EMAILS.includes(REV_CANDIDATES[0]), false);
});

test("the 3 Dec roster: Others loses only the named rows", () => {
    const before = countGroups(ROSTER, baseMemberGroup);
    const after = countGroups(ROSTER, memberGroup);
    assert.deepEqual(before, {
        Testers: 0,
        "Living Room": 0,
        "Founding Beta": 13,
        DLRH: 25,
        Others: 34,
    });
    assert.deepEqual(after, {
        Testers: 4,
        "Living Room": 3,
        "Founding Beta": 13,
        DLRH: 25,
        Others: 27,
    });
    const grouped = Object.fromEntries(groupMembers(ROSTER).map((group) => [group.name, group.emails]));
    assert.deepEqual(grouped[TESTERS], [...TESTER_GROUP_EMAILS].sort());
    assert.deepEqual(grouped[LIVING_ROOM], [...LIVING_ROOM_EMAILS].sort());
    for (const email of REV_CANDIDATES) assert.equal(grouped[OTHERS].includes(email), true);
    const moved = new Set([...TESTER_GROUP_EMAILS, ...LIVING_ROOM_EMAILS]);
    for (const member of ROSTER) {
        if (moved.has(member.email)) continue;
        assert.equal(memberGroup(member), baseMemberGroup(member), member.email);
    }
});

test("the owner read does not select access fields or write a row", () => {
    const source = fs.readFileSync(new URL("../lib/airtable.js", import.meta.url), "utf8");
    const start = source.indexOf("export async function listMembersForGroups");
    const end = source.indexOf("export async function getChatsByEmail");
    assert.ok(start > 0 && end > start);
    const fn = source.slice(start, end);
    assert.match(fn, /fields: \["email", "beta_member_started_at", "dlrh_member_started_at"\]/);
    assert.equal(fn.includes("member_active"), false);
    assert.equal(fn.includes("tier_active"), false);
    assert.equal(fn.includes("writeRow"), false);
    assert.equal(fn.includes(".update"), false);
    assert.equal(fn.includes(".create"), false);
    const route = fs.readFileSync(new URL("../app/api/owner/members/route.ts", import.meta.url), "utf8");
    assert.match(route, /groupMembers\(members\)/);
    assert.equal(route.includes("member_active"), false);
    assert.equal(route.includes("tier_active"), false);
    const page = fs.readFileSync(new URL("../app/owner/page.tsx", import.meta.url), "utf8");
    assert.match(page, /Member groups/);
    assert.match(page, /does not change sign-in or access/);
});

if (!process.exitCode) console.log(`\n${passed} passed`);
