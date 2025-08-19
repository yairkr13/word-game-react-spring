import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { toastBus } from "../components/ToastCenter";
import { getAll as getLocalCategories } from "../services/localCategories";

export default function Home() {
    const [nickname, setNickname] = useState("");
    const [category, setCategory] = useState("");
    const [categories, setCategories] = useState([]);
    const [loadingCats, setLoadingCats] = useState(false);
    const navigate = useNavigate();

    async function refreshCategories() {
        try {
            setLoadingCats(true);

            // בשלב זה טוען מקטגוריות ב־localStorage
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

        // שומרים רק למשחק הנוכחי (נמחק בסיום המשחק)
        sessionStorage.setItem("nickname", nick);
        navigate(`/game?category=${encodeURIComponent(category)}`);
    }

    return (
        <div className="row justify-content-center">
            <div className="col-md-8 col-lg-6">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h1 className="h4 mb-3">Welcome to the Word Game</h1>
                        <p className="text-muted">
                            Guess the word (mix of Hangman &amp; Wordle). Choose a category and start!
                        </p>

                        <form className="row g-3" onSubmit={handleStart}>
                            <div className="col-12">
                                <label className="form-label">Nickname</label>
                                <input
                                    className="form-control"
                                    maxLength={20}
                                    value={nickname}
                                    onChange={(e) => setNickname(e.target.value)}
                                    placeholder="Enter a unique nickname"
                                />
                                <div className="form-text">Will be used for the leaderboard.</div>
                            </div>

                            <div className="col-12">
                                <label className="form-label">Category</label>
                                <div className="input-group">
                                    <select
                                        className="form-select"
                                        value={category}
                                        onChange={(e) => setCategory(e.target.value)}
                                        onFocus={refreshCategories}  // רענון בכל פתיחה של ה-dropdown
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
                                    >
                                        {loadingCats ? "Loading…" : "Refresh"}
                                    </button>
                                </div>
                                <div className="form-text">Categories are loaded from Admin (local) for now.</div>
                            </div>

                            <div className="col-12 d-grid">
                                <button className="btn btn-primary btn-lg" type="submit">
                                    Start Game
                                </button>
                            </div>
                        </form>

                    </div>
                </div>
            </div>
        </div>
    );
}
