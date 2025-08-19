import React, { useEffect, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { toastBus } from "./ToastCenter";

export default function AppNavbar() {
    const location = useLocation();
    const inGame = location.pathname.startsWith("/game"); // רק בעמוד המשחק

    // נשמר כדי לאפשר הודעה מותאמת אם לוחצים כשהוא כבוי (לא חובה nickname כאן)
    const [hasNick, setHasNick] = useState(!!sessionStorage.getItem("nickname"));
    useEffect(() => {
        const onChange = () => setHasNick(!!sessionStorage.getItem("nickname"));
        window.addEventListener("nickname-changed", onChange);
        window.addEventListener("storage", onChange);
        return () => {
            window.removeEventListener("nickname-changed", onChange);
            window.removeEventListener("storage", onChange);
        };
    }, []);

    const linkClass = ({ isActive }) => "nav-link" + (isActive ? " active" : "");

    return (
        <nav className="navbar navbar-expand-lg bg-body-tertiary sticky-top shadow-sm">
            <div className="container">
                <NavLink className="navbar-brand fw-semibold d-flex align-items-center gap-2" to="/">
                    🔤 <span>Word Game</span>
                </NavLink>

                <button
                    className="navbar-toggler"
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target="#mainNav"
                    aria-controls="mainNav"
                    aria-expanded="false"
                    aria-label="Toggle navigation"
                >
                    <span className="navbar-toggler-icon"></span>
                </button>

                <div id="mainNav" className="collapse navbar-collapse">
                    <ul className="navbar-nav ms-auto gap-lg-1">
                        <li className="nav-item">
                            <NavLink className={linkClass} to="/">🏠 Home</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink
                                className={({ isActive }) =>
                                    `nav-link${isActive ? " active" : ""}${!inGame ? " disabled" : ""}`
                                }
                                to="/game"
                                aria-disabled={!inGame}
                                tabIndex={!inGame ? -1 : undefined}
                                onClick={(e) => {
                                    if (!inGame) {
                                        e.preventDefault();
                                        // הודעה נעימה: מתחילים משחק חדש רק דרך Home
                                        toastBus.show(
                                            hasNick
                                                ? "To start a new round, go to Home and choose a category."
                                                : "Start from Home: enter nickname & category first.",
                                            "warning"
                                        );
                                    }
                                }}
                            >
                                🎮 Game
                            </NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className={linkClass} to="/leaderboard">🏆 Leaderboard</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className={linkClass} to="/admin">🛠️ Admin</NavLink>
                        </li>

                        <li className="nav-item">
                            <NavLink className={linkClass} to="/about">ℹ️ About</NavLink>
                        </li>
                    </ul>
                </div>
            </div>
        </nav>
    );
}
