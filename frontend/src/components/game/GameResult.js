// src/components/game/GameResult.js
import React from "react";
import { Link } from "react-router-dom";

/**
 * GameResult
 * props:
 *  - status: "playing" | "won" | "lost" (כרגע בשימוש "won")
 *  - secretWord: המילה שנמצאה
 *  - score: ניקוד סופי
 */
export default function GameResult({ status, secretWord, score }) {
    if (status === "playing") return null;

    const isWin = status === "won";

    return (
        <div className="mt-3">
            <div className={`alert ${isWin ? "alert-success" : "alert-danger"} shadow-sm`} role="alert">
                <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-2">
                    <div className="d-flex align-items-center gap-3">
                        <span style={{ fontSize: 28 }}>{isWin ? "🎉" : "😿"}</span>
                        <div>
                            <div className="fw-bold mb-1">
                                {isWin ? "You won! Nice job." : "Game over."}
                            </div>
                            <div className="text-muted">
                                Secret word:&nbsp;
                                <span className="fw-semibold text-uppercase">{secretWord}</span>
                            </div>
                        </div>
                    </div>

                    <div className="d-flex align-items-center gap-3">
                        <div className="badge text-bg-success fs-6">Score {Number(score || 0)}</div>
                        <div className="d-flex gap-2">
                            <Link to="/" className="btn btn-outline-secondary btn-sm">
                                Home
                            </Link>
                            {/* קישורים אופציונליים: אפשר להוסיף Start new round לפי ה־UX שלך */}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
