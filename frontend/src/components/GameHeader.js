import React from "react";

export default function GameHeader({ nickname, category, seconds, attempts }) {
    return (
        <div className="col-12 d-flex align-items-center justify-content-between">
            <div>
                <span className="badge text-bg-secondary me-2">Player: {nickname}</span>
                <span className="badge text-bg-info">Category: {category}</span>
            </div>
            <div className="text-end">
                <span className="badge text-bg-dark me-2">Time: {seconds}s</span>
                <span className="badge text-bg-dark">Attempts: {attempts}</span>
            </div>
        </div>
    );
}
