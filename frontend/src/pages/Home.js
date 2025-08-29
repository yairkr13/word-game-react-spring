import React, { useEffect, useState, useCallback, useId } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { toastBus } from "../components/layout/ToastCenter";

// Nickname must be 2–20 chars; start with a letter; allow letters/digits/space/-/_
const NICK_RX = /^[A-Za-z][A-Za-z0-9 _-]{1,19}$/;

/**
 * Home
 * Landing page for the game:
 * - Clears any previous nickname session
 * - Loads categories + word counts
 * - Validates nickname/category and navigates to the game screen
 */
export default function Home() {
    const navigate = useNavigate();

    const nickId = useId();
    const catId = useId();

    const [nickname, setNickname] = useState("");
    const [categories, setCategories] = useState([]); // ["animals", ...]
    const [counts, setCounts] = useState(null);       // { animals: 3, ... } | null (not loaded / loading)
    const [selected, setSelected] = useState("");
    const [serverAvailable, setServerAvailable] = useState(true);
    const [loading, setLoading] = useState(false);

    // Clear nickname when the Home page mounts
    useEffect(() => {
        sessionStorage.removeItem("nickname");
        window.dispatchEvent(new Event("nickname-changed"));
    }, []);

    /**
     * Load categories and their word counts from the API.
     * Gracefully handles server downtime and selection drift.
     */
    const loadAll = useCallback(async () => {
        setLoading(true);
        try {
            const cats = await api.getCategories();
            const arr = Array.isArray(cats) ? cats : [];
            setCategories(arr);

            const map = (await api.getWordCounts()) || {};
            const fullMap = Object.fromEntries(arr.map((c) => [c, Number(map[c] || 0)]));
            setCounts(fullMap);

            if (selected && !arr.includes(selected)) setSelected("");
            setServerAvailable(true);
        } catch {
            // Server down / fetch failed
            setServerAvailable(false);
            setCategories([]);
            setCounts(null);
        } finally {
            setLoading(false);
        }
    }, [selected]);

    // Initial load
    useEffect(() => {
        void loadAll();
    }, [loadAll]);

    /**
     * Validate inputs and navigate to the game page.
     * Shows user-friendly toasts when inputs are invalid or server is down.
     */
    function startGame(e) {
        e?.preventDefault?.();

        if (!serverAvailable) {
            toastBus.show("Cannot start the game because the server is unavailable.", "danger");
            return;
        }

        const name = (nickname || "").trim();
        if (!NICK_RX.test(name)) {
            toastBus.show("Nickname must be 2–20 chars (letters/digits/space/-/_).", "warning");
            return;
        }
        if (!selected) {
            toastBus.show("Please choose a category.", "warning");
            return;
        }
        if ((counts?.[selected] || 0) === 0) {
            toastBus.show("Chosen category has no words yet.", "warning");
            return;
        }

        sessionStorage.setItem("nickname", name);
        window.dispatchEvent(new Event("nickname-changed"));
        navigate(`/game?category=${encodeURIComponent(selected)}`);
    }

    // Button availability helper
    const canPlay =
        serverAvailable &&
        Boolean(nickname.trim()) &&
        Boolean(selected) &&
        (counts?.[selected] || 0) > 0;

    return (
        <div className="container py-4">
            <div className="row justify-content-center">
                <div className="col-12 col-lg-10">
                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body p-4 p-md-5 bg-light-subtle rounded-4">
                            <div className="d-flex align-items-center mb-2 my-1">
                                <h2
                                    className="fw-bold text-center mb-3"
                                    style={{
                                        color: "#333",
                                        textShadow: "2px 2px 5px rgba(0,0,0,0.15)",
                                        fontSize: "2rem",
                                        letterSpacing: "0.4px"
                                    }}
                                >
                                    Welcome to the Word Game
                                </h2>


                            </div>
                            <div className="text-muted mb-4">
                                Guess the word (mix of <em>Hangman</em> &amp; <em>Wordle</em>). Choose a category and start!
                            </div>

                            {!serverAvailable && (
                                <div className="alert alert-danger d-flex align-items-center" role="alert">
                  <span className="me-3">
                    ⚠️ The server is currently unavailable. You cannot start the game until it’s back online.
                  </span>
                                    <button
                                        type="button"
                                        className="btn btn-outline-danger btn-sm ms-auto"
                                        onClick={loadAll}
                                        disabled={loading}
                                        title="Retry"
                                    >
                                        {loading ? "Checking..." : "Retry"}
                                    </button>
                                </div>
                            )}

                            <form className="row gy-3" onSubmit={startGame} autoComplete="off">
                                {/* Nickname */}
                                <div className="col-12">
                                    <label className="form-label" htmlFor={nickId}>Nickname</label>
                                    <input
                                        id={nickId}
                                        name="nickname"
                                        className="form-control"
                                        placeholder="Nickname"
                                        value={nickname}
                                        onChange={(e) => setNickname(e.target.value)}
                                        maxLength={20}
                                        aria-describedby={`${nickId}-help`}
                                        inputMode="text"
                                    />
                                    <div id={`${nickId}-help`} className="form-text">
                                        Will be used for the leaderboard.
                                    </div>
                                </div>

                                {/* Category */}
                                <div className="col-12">
                                    <label className="form-label" htmlFor={catId}>Category</label>
                                    <select
                                        id={catId}
                                        name="category"
                                        className="form-select"
                                        value={selected}
                                        onChange={(e) => setSelected(e.target.value)}
                                        aria-describedby={`${catId}-help`}
                                        disabled={!serverAvailable || loading}
                                    >
                                        {/* Loading / empty / populated states */}
                                        {loading ? (
                                            <option value="">Loading…</option>
                                        ) : categories.length === 0 ? (
                                            <option value="">No categories</option>
                                        ) : (
                                            <>
                                                <option value="">Choose...</option>
                                                {categories.map((c) => {
                                                    const count = counts?.[c] ?? 0;
                                                    return (
                                                        <option key={c} value={c} disabled={count === 0}>
                                                            {c} {count === 0 ? "(0 words)" : `(${count})`}
                                                        </option>
                                                    );
                                                })}
                                            </>
                                        )}
                                    </select>
                                    <div id={`${catId}-help`} className="form-text">
                                        Categories with 0 words are disabled.
                                    </div>
                                </div>

                                {/* Start */}
                                <div className="col-12">
                                    <button className="btn btn-success" type="submit" disabled={!canPlay || loading}>
                                        {loading ? "Checking…" : "Start Game"}
                                    </button>
                                </div>
                            </form>

                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
