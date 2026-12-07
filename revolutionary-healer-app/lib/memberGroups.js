// Owner-only labels for the member list. This does not grant or remove
// access, and it does not write member_active, tier_active, beta, DLRH,
// or pass fields. isTester() is a separate count exclusion and is not
// used here, so a gapqa alias stays in Others unless it is named below.

export const FOUNDING_BETA = "Founding Beta";
export const DLRH = "DLRH";
export const OTHERS = "Others";
export const LIVING_ROOM = "Living Room";
export const TESTERS = "Testers";

// The two cohorts already stored on the member row, then everyone else.
// Testers and Living Room are display overrides on top of that.
export const BASE_GROUPS = [FOUNDING_BETA, DLRH, OTHERS];
export const MEMBER_GROUPS = [TESTERS, LIVING_ROOM, FOUNDING_BETA, DLRH, OTHERS];

// Rachael's own login, Ray (the address the app tests call Ray), Sarah, and Alysa.
// Rev's login is not one address: five +gapqa aliases exist and none is named Rev.
// Those five stay in Others until one is named. They are not guessed into Testers.
export const TESTER_GROUP_EMAILS = [
    "rachaelsbutterflyeffect@gmail.com",
    "rachael.ball08@gmail.com",
    "sarahashleywheeler@gmail.com",
    "alysa.rushton@gmail.com",
];

// Living Room subscribers. No Living Room group existed; this label is new.
// Confirmed on the Members table. Access fields are not read or written.
export const LIVING_ROOM_EMAILS = [
    "gigi.k11@hotmail.com",
    "kanikagarg5@yahoo.co.in",
    "jillasherman@yahoo.com",
];

export function normalizeGroupEmail(email) {
    return typeof email === "string" ? email.trim().toLowerCase() : "";
}

export function baseMemberGroup(member) {
    if (member && member.betaStartedAt) return FOUNDING_BETA;
    if (member && member.dlrhStartedAt) return DLRH;
    return OTHERS;
}

export function memberGroup(member) {
    const email = normalizeGroupEmail(member && member.email);
    if (TESTER_GROUP_EMAILS.includes(email)) return TESTERS;
    if (LIVING_ROOM_EMAILS.includes(email)) return LIVING_ROOM;
    return baseMemberGroup(member);
}

export function groupMembers(members) {
    const buckets = Object.fromEntries(MEMBER_GROUPS.map((name) => [name, []]));
    for (const member of members || []) {
        const email = normalizeGroupEmail(member && member.email);
        if (!email) continue;
        buckets[memberGroup(member)].push(email);
    }
    for (const name of MEMBER_GROUPS) buckets[name].sort();
    return MEMBER_GROUPS.map((name) => ({
        name,
        count: buckets[name].length,
        emails: buckets[name],
    }));
}

export function countGroups(members, assign) {
    const counts = Object.fromEntries(MEMBER_GROUPS.map((name) => [name, 0]));
    for (const member of members || []) {
        const email = normalizeGroupEmail(member && member.email);
        if (!email) continue;
        const name = assign(member);
        counts[name] = (counts[name] || 0) + 1;
    }
    return counts;
}
