import React from "react";
import useLeaderboard from "../hooks/useLeaderboard";
import { clearLeaderboard } from "../services/score";

export default function Leaderboard() {
    const { scores, loading, error, fetchLeaderboard } = useLeaderboard();

    const onClear = () => {
        clearLeaderboard();
        fetchLeaderboard();
    };

    // מיון גלובלי: ניקוד ↓, זמן ↑, שם ↑
    const rows = [...(scores || [])].sort(
        (a, b) =>
            (b.score ?? 0) - (a.score ?? 0) ||
            (a.seconds ?? Infinity) - (b.seconds ?? Infinity) ||
            String(a.nickname || "").localeCompare(String(b.nickname || ""))
    );

    const top3 = rows.slice(0, 3);
    const rest = rows.slice(3);

    return (
        <div className="min-vh-100 py-5 bg-light">
            <div className="container">
                {/* כותרת + כפתורים */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h2 className="fw-bold m-0 text-center w-100">Leaderboard</h2>
                    <div className="position-absolute end-0 d-flex gap-2">
                    </div>
                </div>

                {/* תוכן */}
                {loading ? (
                    <div className="d-flex justify-content-center py-5">
                        <div className="spinner-border text-primary" role="status">
                            <span className="visually-hidden">Loading...</span>
                        </div>
                    </div>
                ) : error ? (
                    <div className="alert alert-danger text-center">
                        <div className="mb-2">Error loading leaderboard.</div>
                        <button className="btn btn-outline-danger" onClick={fetchLeaderboard}>
                            Retry
                        </button>
                    </div>
                ) : rows.length === 0 ? (
                    <div className="alert alert-info bg-white border-info text-center">
                        No players yet — play a round and claim the top spot!
                    </div>
                ) : (
                    <>
                        {/* פודיום טופ-3: מסודר ויזואלית 2 | 1 | 3 */}
                        <div className="row g-4 justify-content-center mb-4">
                            {top3.map((s, i) => {
                                // נרצה שהראשון יהיה באמצע ובולט יותר
                                const orderMd = ["order-md-2", "order-md-1", "order-md-3"][i]; // שני | ראשון | שלישי
                                const trophy = ["🥇", "🥈", "🥉"][i] || "🏆";
                                const cardPadding = i === 0 ? "py-4" : "py-3"; // ראשון קצת גבוה יותר
                                const rank = i + 1;

                                return (
                                    <div key={`${s.nickname}-${s.date}-${i}`} className={`col-12 col-md-4 ${orderMd}`}>
                                        <div className={`card border-0 shadow ${cardPadding}`}>
                                            <div className="card-body d-flex flex-column align-items-center text-center">
                                                <div className="display-5 mb-2">{trophy}</div>
                                                <div className="h5 mb-1">{s.nickname}</div>
                                                <div className="mb-3">
                                                    <span className="badge bg-success me-2">Score {s.score}</span>
                                                    <span className="badge bg-dark">Time {s.seconds}s</span>
                                                </div>
                                                {/* "פס" שחור כמו בתמונה – משתמשים ב-Bootstrap utilities בלבד */}
                                                <div className="bg-dark text-white rounded-3 fw-semibold px-3 py-2 w-75">
                                                    Rank #{rank}
                                                </div>
                                                <div className="small text-muted mt-2">
                                                    {s.category} • {new Date(s.date).toLocaleDateString()}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* הרשימה לשאר השחקנים */}
                        {rest.length > 0 && (
                            <div className="card shadow-sm overflow-hidden">
                                {/* בר כחול עליון בסגנון הסקרינשוט */}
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
                                            <th>Time (s)</th>
                                            <th>Category</th>
                                            <th>Date</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {rest.map((s, idx) => (
                                            <tr key={`${s.nickname}-${s.date}-${idx}`}>
                                                <td>{idx + 4}</td>
                                                <td className="fw-semibold">{s.nickname}</td>
                                                <td className="fw-bold">{s.score}</td>
                                                <td>{s.seconds}</td>
                                                <td>
                                                    <span className="badge bg-secondary">{s.category}</span>
                                                </td>
                                                <td>{new Date(s.date).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>

                                <div className="p-2 d-flex justify-content-end gap-2">
                                    <button className="btn btn-sm btn-outline-danger" onClick={onClear}>
                                        Clear
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
