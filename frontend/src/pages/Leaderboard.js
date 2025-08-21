// frontend/src/pages/Leaderboard.js
import { useEffect, useState } from "react";
import { api } from "../services/api";

export default function Leaderboard() {
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [confirmReset, setConfirmReset] = useState(false); // ← בלי חלון מערכת

    async function fetchLeaderboard() {
        try {
            setError("");
            setLoading(true);
            const data = await api.getTopScores(10);
            const arr = Array.isArray(data) ? data : [];
            setRows(
                [...arr].sort(
                    (a, b) =>
                        (b.score ?? 0) - (a.score ?? 0) ||
                        (a.submittedAt ?? Infinity) - (b.submittedAt ?? Infinity) ||
                        String(a.nickname || "").localeCompare(String(b.nickname || ""))
                )
            );
        } catch {
            setError("Error loading leaderboard.");
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        fetchLeaderboard();
    }, []);

    async function doReset() {
        try {
            setLoading(true);
            await api.clearScores();      // DELETE /api/scores
            setConfirmReset(false);
            await fetchLeaderboard();     // רענון הטבלה
        } catch {
            setError("Failed to reset leaderboard.");
            setLoading(false);
        }
    }

    const top3 = rows.slice(0, 3);
    const rest = rows.slice(3);

    if (loading) {
        return (
            <div className="d-flex justify-content-center py-5">
                <div className="spinner-border text-primary" role="status">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="container py-5">
                <div className="alert alert-danger text-center">
                    <div className="mb-2">{error}</div>
                    <button className="btn btn-outline-danger" onClick={fetchLeaderboard}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-vh-100 py-5 bg-light">
            <div className="container">
                {/* כותרת */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="fw-bold m-0 text-center w-100">Leaderboard</h2>
                </div>

                {/* פודיום טופ-3 */}
                {rows.length > 0 && (
                    <>
                        <div className="row g-4 justify-content-center mb-4">
                            {top3.map((s, i) => {
                                const orderMd = ["order-md-2", "order-md-1", "order-md-3"][i];
                                const trophy = ["🥇", "🥈", "🥉"][i] || "🏆";
                                const cardPadding = i === 0 ? "py-4" : "py-3";
                                const rank = i + 1;
                                return (
                                    <div key={`${s.nickname}-${s.submittedAt}-${i}`} className={`col-12 col-md-4 ${orderMd}`}>
                                        <div className={`card border-0 shadow ${cardPadding}`}>
                                            <div className="card-body d-flex flex-column align-items-center text-center">
                                                <div className="display-5 mb-2">{trophy}</div>
                                                <div className="h5 mb-1" style={{ direction: "rtl" }}>{s.nickname}</div>
                                                <div className="mb-3">
                                                    <span className="badge bg-success me-2">Score {s.score}</span>
                                                </div>
                                                <div className="bg-dark text-white rounded-3 fw-semibold px-3 py-2 w-75">
                                                    Rank #{rank}
                                                </div>
                                                <div className="small text-muted mt-2">
                                                    {s.submittedAt ? new Date(s.submittedAt).toLocaleString() : "-"}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* שאר הרשומות */}
                        {rest.length > 0 && (
                            <div className="card shadow-sm overflow-hidden mb-3">
                                <div className="bg-info-subtle text-info-emphasis text-center fw-bold py-2">
                                    Other Players
                                </div>
                                <div className="table-responsive">
                                    <table className="table table-striped table-hover mb-0 text-center align-middle">
                                        <thead className="table-light">
                                        <tr>
                                            <th style={{ width: 90 }}>Rank</th>
                                            <th>Nickname</th>
                                            <th>Score</th>
                                            <th>When</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {rest.map((s, idx) => (
                                            <tr key={`${s.nickname}-${s.submittedAt}-${idx}`}>
                                                <td>{idx + 4}</td>
                                                <td className="fw-semibold" style={{ direction: "rtl" }}>{s.nickname}</td>
                                                <td className="fw-bold">{s.score}</td>
                                                <td>{s.submittedAt ? new Date(s.submittedAt).toLocaleString() : "-"}</td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* אם אין רשומות */}
                {rows.length === 0 && (
                    <div className="alert alert-info bg-white border-info text-center">
                        No players yet — play a round and claim the top spot!
                    </div>
                )}

                {/* כפתור איפוס + אישור Inline */}
                <div className="d-flex justify-content-center mt-3">
                    {!confirmReset ? (
                        <button
                            className="btn btn-outline-danger"
                            onClick={() => setConfirmReset(true)}
                        >
                            Reset Leaderboard
                        </button>
                    ) : (
                        <div className="d-flex gap-2 align-items-center">
                            <span className="text-muted">Reset leaderboard?</span>
                            <button className="btn btn-danger btn-sm" onClick={doReset}>Confirm</button>
                            <button className="btn btn-secondary btn-sm" onClick={() => setConfirmReset(false)}>Cancel</button>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
