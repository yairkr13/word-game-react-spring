import React from "react";
import { Link } from "react-router-dom";

/**
 * GameResult
 * Displays the final result of the game once it's over.
 *
 * @param {Object} props
 * @param {"playing"|"won"|"lost"} props.status - Current game status
 * @param {string} props.secretWord - The word that was being guessed
 * @param {number} props.score - Final score of the player
 */
export default function GameResult({ status, secretWord, score }) {
    if (status === "playing") return null;

    const isWin = status === "won";

    return (
        <div className="mt-3">
            <div
                className={`alert ${isWin ? "alert-success" : "alert-danger"} shadow-sm`}
                role="alert"
            >
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2">
                    {/* Left side: result emoji + message + revealed secret word */}
                    <div className="d-flex align-items-center gap-3">
                        <span style={{ fontSize: 28 }}>{isWin ? "🎉" : "😿"}</span>
                        <div>
                            <div className="fw-bold mb-1">
                                {isWin ? "Nice job." : "Game over."}
                            </div>
                            <div className="text-muted">
                                Secret word:&nbsp;
                                <span className="fw-semibold text-uppercase">{secretWord}</span>
                            </div>
                        </div>
                    </div>

                    {/* Right side: final score + navigation */}
                    <div className="d-flex align-items-center gap-3">
                        <div className="badge text-bg-success fs-6">
                            Score {Number(score || 0)}
                        </div>
                        <div className="d-flex gap-2">
                            <Link
                                to="/leaderboard"
                                className="btn btn-outline-secondary btn-sm"
                            >
                                Leaderboard
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}