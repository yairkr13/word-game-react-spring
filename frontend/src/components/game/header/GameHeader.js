import React from "react";

/**
 * GameHeader
 * Displays player/session metadata: nickname, category, elapsed time, attempts, and score.
 * Layout: two columns - left (player + category) and right (time/attempts/score).
 *
 * @param {Object} props
 * @param {string} props.nickname - Current player's nickname.
 * @param {string} props.category - Active category name.
 * @param {number} props.seconds  - Elapsed time in seconds.
 * @param {number} props.attempts - Number of attempts taken.
 * @param {number} props.score    - Current score value.
 */
export default function GameHeader({ nickname, category, seconds, attempts, score }) {
    return (
        <div className="col-12 d-flex align-items-center justify-content-between">
            {/* Left side: identity & context */}
            <div>
                <span className="badge text-bg-secondary me-2">Player: {nickname}</span>
                <span className="badge text-bg-info">Category: {category}</span>
            </div>

            {/* Right side: live session stats */}
            <div className="text-end">
                <span className="badge text-bg-dark me-2">Time: {seconds ?? 0}s</span>
                <span className="badge text-bg-dark me-2">Attempts: {attempts ?? 0}</span>
                <span className="badge text-bg-success">Score: {score ?? 0}</span>
            </div>
        </div>
    );
}
