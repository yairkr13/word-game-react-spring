import React from "react";

// GameHeader.js
export default function GameHeader({ nickname, category, seconds, attempts, score }) {
    return (
        <div className="col-12 d-flex align-items-center justify-content-between">
            <div>
                <span className="badge text-bg-secondary me-2">Player: {nickname}</span>
                <span className="badge text-bg-info">Category: {category}</span>
            </div>
            <div className="text-end">
                <span className="badge text-bg-dark me-2">Time: {seconds ?? 0}s</span>
                <span className="badge text-bg-dark me-2">Attempts: {attempts ?? 0}</span>
                <span className="badge text-bg-success">Score: {score ?? 0}</span>
            </div>
        </div>
    );
}
