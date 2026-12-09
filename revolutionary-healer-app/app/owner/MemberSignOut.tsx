"use client";

// Owner panel: every member with a "Sign out" button (Dec 9 2026).
// Sign out revokes that member's server sessions. Their password stays the same and no
// email is sent; their app sends them to the sign-in screen on its next session check.
import { useState } from "react";
import styles from "./owner.module.css";

type Member = { email: string; memberActive: boolean; tierActive: boolean; signedInSessions: number; signedInUntil: string | null };

function toronto(iso: string | null) {
    if (!iso) return "";
    return new Date(iso).toLocaleString("en-CA", { timeZone: "America/Toronto", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) + " ET";
}

export default function MemberSignOut() {
    const [members, setMembers] = useState<Member[] | null>(null);
    const [filter, setFilter] = useState("");
    const [busy, setBusy] = useState("");
    const [note, setNote] = useState("");
    const [error, setError] = useState("");

    async function loadMembers() {
        setError("");
        setBusy("list");
        try {
            const res = await fetch("/api/owner/members", { credentials: "same-origin", cache: "no-store" });
            const data = await res.json();
            if (!res.ok) { setError(data.code === "owner_auth" ? "Owner sign-in required." : data.error || "Could not load members."); return; }
            setMembers(data.members || []);
        } catch { setError("Could not load members."); } finally { setBusy(""); }
    }

    async function signOut(email: string) {
        if (!window.confirm(`Sign out ${email} on every device? Their password stays the same and no email is sent.`)) return;
        setError(""); setNote(""); setBusy(email);
        try {
            const res = await fetch("/api/owner/signout", {
                method: "POST", credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email }),
            });
            const data = await res.json();
            if (!res.ok || !data.ok) { setError(data.error || "Sign out did not finish."); return; }
            setNote(`${data.email} is signed out (${data.sessionsRevoked} session${data.sessionsRevoked === 1 ? "" : "s"} ended).`);
            setMembers((list) => (list || []).map((m) => (m.email === data.email ? { ...m, signedInSessions: 0, signedInUntil: null } : m)));
        } catch { setError("Sign out did not finish."); } finally { setBusy(""); }
    }

    async function signOutAll() {
        const typed = window.prompt("This signs out EVERY member on every device (not you). Passwords stay the same and no email is sent. Type SIGN OUT ALL MEMBERS to confirm.");
        if (typed !== "SIGN OUT ALL MEMBERS") return;
        setError(""); setNote(""); setBusy("all");
        try {
            const res = await fetch("/api/owner/signout-all", {
                method: "POST", credentials: "same-origin",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ confirm: typed }),
            });
            const data = await res.json();
            if (!res.ok) { setError(data.error || "Bulk sign-out did not finish."); return; }
            setNote(`Checked ${data.members} members. ${data.membersSignedOut} were signed in and are now signed out (${data.sessionsRevoked} sessions ended).${data.failed?.length ? ` Not finished for: ${data.failed.join(", ")}.` : ""}`);
            setMembers((list) => (list ? list.map((m) => ({ ...m, signedInSessions: 0, signedInUntil: null })) : list));
        } catch { setError("Bulk sign-out did not finish."); } finally { setBusy(""); }
    }

    const shown = (members || []).filter((m) => !filter || m.email.includes(filter.trim().toLowerCase()));

    return (
        <section className={styles.members}>
            <h2>Members</h2>
            <p>Sign out ends a member&rsquo;s sessions on every device. They sign back in with the same password. No email is sent.</p>
            <div className={styles.controls}>
                <button type="button" onClick={loadMembers} disabled={busy === "list"}>{busy === "list" ? "Loading…" : members ? "Refresh members" : "Show members"}</button>
                <button type="button" onClick={signOutAll} disabled={!!busy}>{busy === "all" ? "Signing everyone out…" : "Sign out all members"}</button>
                {members ? <label>Find <input value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="email" /></label> : null}
            </div>
            {error ? <p className={styles.alert}>{error}{error.startsWith("Owner") ? <> <a href="/?next=/owner">Sign in and return here</a></> : null}</p> : null}
            {note ? <p className={styles.ok}>{note}</p> : null}
            {members ? (
                <ul className={styles.memberList}>
                    {shown.map((m) => (
                        <li key={m.email} className={styles.memberRow}>
                            <span className={styles.memberEmail}>{m.email}</span>
                            <span className={styles.memberState}>{m.signedInSessions ? `Signed in (${m.signedInSessions}) until ${toronto(m.signedInUntil)}` : "No active session"}</span>
                            <button type="button" onClick={() => signOut(m.email)} disabled={!!busy}>{busy === m.email ? "Signing out…" : "Sign out"}</button>
                        </li>
                    ))}
                </ul>
            ) : null}
        </section>
    );
}
