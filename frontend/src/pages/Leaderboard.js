// frontend/src/pages/Leaderboard.js
import { useEffect, useState, useId } from "react";
import { api } from "../services/api";

/**
 * @typedef {Object} ScoreRow
 * @property {string} nickname
 * @property {number} score
 * @property {string} [submittedAt] - Optional ISO timestamp from backend
 */

/**
 * Leaderboard
 * Renders the top scores table:
 * - Fetches scores from backend
 * - Handles loading/error states
 * - Sorts by score (desc), then by submittedAt (asc when available), then by nickname (asc)
 * - Shows podium (top 3) and a table for the rest
 *
 * @returns {JSX.Element}
 */
export default function Leaderboard() {
    /** @type {[ScoreRow[], Function]} */
    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [confirmReset, setConfirmReset] = useState(false);
    const tableCaptionId = useId();
    const headingId = useId();

    /**
     * Fetch leaderboard data and apply stable sorting.
     * Sorting keys:
     * 1) score (desc)
     * 2) submittedAt (asc; missing dates are treated as epoch 0)
     * 3) nickname (asc, case-insensitive locale compare)
     *
     * @returns {Promise<void>}
     */
    async function fetchLeaderboard() {
        try {
            setError("");
            setLoading(true);
            /** @type {ScoreRow[]|any} */
            const data = await api.getTopScores(10);
            const arr = Array.isArray(data) ? /** @type {ScoreRow[]} */ (data) : [];

            setRows(
                [...arr].sort(
                    (a, b) =>
                        (b.score ?? 0) - (a.score ?? 0) ||
                        (new Date(a?.submittedAt || 0) - new Date(b?.submittedAt || 0)) ||
                        String(a.nickname || "").localeCompare(String(b.nickname || ""))
                )
            );
        } catch {
            setError(
                "Cannot display the leaderboard because the server is unavailable. Please try again later.⚠️"
            );
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        // Explicitly ignore the returned Promise to avoid linter warnings
        void fetchLeaderboard();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /**
     * Reset the leaderboard on the server and refresh the table.
     *
     * @returns {Promise<void>}
     */
    async function doReset() {
        try {
            setLoading(true);
            await api.clearScores(); // DELETE /api/scores
            setConfirmReset(false);
            await fetchLeaderboard(); // refresh table
        } catch {
            setError("Failed to reset leaderboard.");
            setLoading(false);
        }
    }

    const top3 = rows.slice(0, 3);
    const rest = rows.slice(3);

    if (loading) {
        return (
            <main
                className="d-flex justify-content-center py-5"
                aria-busy="true"
                aria-describedby={headingId}
            >
                <div className="spinner-border text-primary" role="status" aria-label="Loading">
                    <span className="visually-hidden">Loading...</span>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="container py-5" aria-describedby={headingId}>
                <h1 id={headingId} className="visually-hidden">Leaderboard</h1>
                <div className="alert alert-danger text-center" role="alert">
                    <div className="mb-2">{error}</div>
                    <button type="button" className="btn btn-outline-danger" onClick={fetchLeaderboard}>
                        Retry
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="min-vh-100 py-5 bg-light" aria-labelledby={headingId}>
            <div className="container">
                {/* Heading */}
                <div className="d-flex justify-content-between align-items-center mb-4">
                    <h1 id={headingId} className="fw-bold m-0 text-center w-100">Leaderboard</h1>
                </div>

                {/* Podium (Top 3) */}
                {rows.length > 0 && (
                    <>
                        <div className="row g-4 justify-content-center mb-4">
                            {top3.map((s, i) => {
                                const orderMd = ["order-md-2", "order-md-1", "order-md-3"][i];
                                const trophy = ["🥇", "🥈", "🥉"][i] || "🏆";
                                const cardPadding = i === 0 ? "py-4" : "py-3";
                                const rank = i + 1;
                                const key = `${String(s.nickname || "").toLowerCase()}-${s?.submittedAt ?? i}`;
                                const dt = s?.submittedAt ? new Date(s.submittedAt) : null;

                                return (
                                    <div key={key} className={`col-12 col-md-4 ${orderMd}`}>
                                        <div className={`card border-0 shadow ${cardPadding}`}>
                                            <div className="card-body d-flex flex-column align-items-center text-center">
                                                <div className="display-5 mb-2" aria-hidden="true">{trophy}</div>
                                                <div className="h5 mb-1" style={{ direction: "rtl" }}>{s.nickname}</div>
                                                <div className="mb-3">
                          <span className="badge bg-success me-2" aria-label={`Score ${s.score}`}>
                            Score {s.score}
                          </span>
                                                </div>
                                                <div
                                                    className="bg-dark text-white rounded-3 fw-semibold px-3 py-2 w-75"
                                                    aria-label={`Rank ${rank}`}
                                                >
                                                    Rank #{rank}
                                                </div>
                                                <div className="small text-muted mt-2">
                                                    {dt ? (
                                                        <time dateTime={dt.toISOString()}>{dt.toLocaleString()}</time>
                                                    ) : (
                                                        "-"
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Other players table */}
                        {rest.length > 0 && (
                            <div className="card shadow-sm overflow-hidden mb-3">
                                <div className="bg-info-subtle text-info-emphasis text-center fw-bold py-2">
                                    Other Players
                                </div>
                                <div className="table-responsive">
                                    <table
                                        className="table table-striped table-hover mb-0 text-center align-middle"
                                        aria-describedby={tableCaptionId}
                                    >
                                        <caption id={tableCaptionId} className="text-muted"></caption>
                                        <thead className="table-light">
                                        <tr>
                                            <th scope="col" style={{ width: 90 }}>Rank</th>
                                            <th scope="col">Nickname</th>
                                            <th scope="col">Score</th>
                                            <th scope="col">When</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {rest.map((s, idx) => {
                                            const key = `${String(s.nickname || "").toLowerCase()}-${s?.submittedAt ?? idx}`;
                                            const dt = s?.submittedAt ? new Date(s.submittedAt) : null;
                                            return (
                                                <tr key={key}>
                                                    <td>{idx + 4}</td>
                                                    <td className="fw-semibold" style={{ direction: "rtl" }}>{s.nickname}</td>
                                                    <td className="fw-bold">{s.score}</td>
                                                    <td>
                                                        {dt ? (
                                                            <time dateTime={dt.toISOString()}>{dt.toLocaleString()}</time>
                                                        ) : (
                                                            "-"
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                )}

                {/* Empty state */}
                {rows.length === 0 && (
                    <div
                        className="alert alert-info bg-white border-info text-center"
                        role="status"
                        aria-live="polite"
                    >
                        No players yet — play a round and claim the top spot!
                    </div>
                )}

                {/* Reset button & inline confirmation */}
                {rows.length > 0 && (
                    <div className="d-flex justify-content-center mt-3">
                        {!confirmReset ? (
                            <button
                                type="button"
                                className="btn btn-outline-danger"
                                onClick={() => setConfirmReset(true)}
                                aria-label="Reset leaderboard"
                            >
                                Reset Leaderboard
                            </button>
                        ) : (
                            <div
                                className="d-flex gap-2 align-items-center"
                                role="group"
                                aria-label="Confirm reset leaderboard"
                            >
                                <span className="text-muted">Reset leaderboard?</span>
                                <button type="button" className="btn btn-danger btn-sm" onClick={doReset}>
                                    Confirm
                                </button>
                                <button
                                    type="button"
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => setConfirmReset(false)}
                                >
                                    Cancel
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
}
