"use client";
// /owner/my-revolution (owner only): each member's My Revolution, read from /api/owner/my-revolution.
// The data route checks the owner session; this page only shows what it returns.
import { useEffect, useState } from "react";

type Row = { email: string; memberName?: string; savedAt?: string; finished?: boolean; finishedAt?: string | null; revolution?: string; section?: string; subcategory?: string;
    focus?: string; goal?: string; recommendedActivations?: { title: string; slug: string }[]; checkIns?: number; inProgress?: boolean };

function when(iso?: string | null) {
    if (!iso) return "";
    try { return new Date(iso).toLocaleString("en-US", { timeZone: "America/Toronto", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + " ET"; } catch { return iso; }
}
function nice(slug: string) { return slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()); }

export default function OwnerMyRevolution() {
    const [rows, setRows] = useState<Row[] | null>(null);
    const [error, setError] = useState("");
    useEffect(() => {
        fetch("/api/owner/my-revolution", { credentials: "same-origin", cache: "no-store" })
            .then(async (r) => {
                const d = await r.json().catch(() => ({}));
                if (r.status === 401) { setError("signin"); return; }
                if (!r.ok) { setError(d.error || "Not available right now."); return; }
                setRows(d.members || []);
            })
            .catch(() => setError("Not available right now."));
    }, []);
    const cell: React.CSSProperties = { padding: "10px 8px", borderBottom: "1px solid #e5ded0", verticalAlign: "top", textAlign: "left" };
    return (
        <main style={{ maxWidth: 1100, margin: "0 auto", padding: 20, fontFamily: "system-ui, sans-serif", color: "#1f2b2a" }}>
            <h1 style={{ fontSize: 24 }}>My Revolution results</h1>
            {error === "signin" ? <p>Please <a href="/?next=/owner/my-revolution">sign in with the owner account</a>.</p> : null}
            {error && error !== "signin" ? <p>{error}</p> : null}
            {!rows && !error ? <p>Loading…</p> : null}
            {rows ? (
                <>
                    <p>{rows.filter((r) => r.finished).length} finished · {rows.length} members saved. A member shows up here after she opens My Revolution once with this update.</p>
                    <div style={{ overflowX: "auto" }}>
                        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
                            <thead><tr>{["Member", "Revolution", "Section", "Subcategory", "Recommended activations", "Finished", "Check-ins"].map((h) => <th key={h} style={{ ...cell, fontWeight: 600 }}>{h}</th>)}</tr></thead>
                            <tbody>
                                {rows.map((r) => (
                                    <tr key={r.email}>
                                        <td style={cell}>{r.memberName ? <div style={{ fontWeight: 600 }}>{r.memberName}</div> : null}{r.email}</td>
                                        <td style={cell}>{r.revolution || (r.inProgress ? "In progress" : "")}{r.focus ? <div style={{ color: "#5b6b69" }}>{r.focus}</div> : null}</td>
                                        <td style={cell}>{r.section}</td>
                                        <td style={cell}>{r.subcategory}</td>
                                        <td style={cell}>{(r.recommendedActivations || []).map((a) => a.title || nice(a.slug)).join(", ")}</td>
                                        <td style={cell}>{r.finished ? when(r.finishedAt) : "Not yet"}</td>
                                        <td style={cell}>{r.checkIns || 0}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </>
            ) : null}
        </main>
    );
}
