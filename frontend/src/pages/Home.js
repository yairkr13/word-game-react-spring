import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
// import { api } from "../services/api"; // נשתמש כשנחבר לשרת
import { toastBus } from "../components/layout/ToastCenter";
import { getAll as getLocalCategories } from "../services/localCategories";

export default function Home() {
    const [nickname, setNickname] = useState("");
    const [category, setCategory] = useState("");
    const [categories, setCategories] = useState([]);
    const [loadingCats, setLoadingCats] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        refreshCategories();
    }, []);

    async function refreshCategories() {
        try {
            setLoadingCats(true);
            const data = getLocalCategories();
            setCategories(Array.isArray(data) ? data : []);
        } finally {
            setLoadingCats(false);
        }
    }

    function handleStart(e) {
        e.preventDefault();
        const nick = nickname.trim();
        if (!nick) return toastBus.show("Please enter a nickname.", "warning");
        if (!category) return toastBus.show("Please choose a category.", "warning");

        sessionStorage.setItem("nickname", nick);
        window.dispatchEvent(new Event("nickname-changed"));
        navigate(`/game?category=${encodeURIComponent(category)}`);
    }

    return (
        <section className="rounded-4 p-4 p-md-5 bg-secondary-subtle bg-gradient">
            <div className="row justify-content-center">
                <div className="col-md-10 col-lg-8">
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <span className="fs-3">🔤</span>
                        <h1 className="h4 m-0">Welcome to the Word Game</h1>
                    </div>
                    <p className="text-muted mb-4">
                        Guess the word (mix of Hangman &amp; Wordle). Choose a category and start!
                    </p>

                    <form className="row g-3" onSubmit={handleStart}>
                        {/* Nickname */}
                        <div className="col-12">
                            <div className="form-floating">
                                <input
                                    id="nick"
                                    className="form-control"
                                    maxLength={20}
                                    value={nickname}
                                    onChange={(e) => setNickname(e.target.value)}
                                    placeholder="Your nickname"
                                />
                                <label htmlFor="nick">Nickname</label>
                            </div>
                            <div className="form-text">Will be used for the leaderboard.</div>
                        </div>

                        {/* Category */}
                        <div className="col-12">
                            <label className="form-label">Category</label>
                            <div className="input-group">
                                <select
                                    className="form-select"
                                    value={category}
                                    onChange={(e) => setCategory(e.target.value)}
                                    onFocus={refreshCategories}
                                >
                                    <option value="">Choose…</option>
                                    {categories.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={refreshCategories}
                                    disabled={loadingCats}
                                    title="Refresh categories"
                                >
                                    {loadingCats ? (
                                        <>
                                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                                            Loading…
                                        </>
                                    ) : (
                                        "Refresh"
                                    )}
                                </button>
                            </div>
                            <div className="form-text">
                                Categories are loaded from Admin (local) for now.
                            </div>

                            {categories.length === 0 && (
                                <div className="alert alert-light border mt-2 mb-0">
                                    No categories yet — add some in{" "}
                                    <a className="alert-link" href="/admin">Admin</a>.
                                </div>
                            )}
                        </div>

                        {/* Start */}
                        <div className="col-12 d-flex gap-2">
                            <button className="btn btn-success" type="submit">
                                Start Game
                            </button>
                            {/* כפתור אופציונלי לעתיד: בחירת רמת קושי/מידע נוסף */}
                            {/* <button className="btn btn-outline-dark" type="button">How it works</button> */}
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}
