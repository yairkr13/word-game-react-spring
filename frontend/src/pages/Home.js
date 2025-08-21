import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toastBus } from "../components/layout/ToastCenter";

import * as categoriesSvc from "../services/categoriesService";
import * as wordsSvc from "../services/wordsService";

export default function Home() {
    const [nickname, setNickname] = useState("");
    const [category, setCategory] = useState("");
    const [categories, setCategories] = useState([]);
    const [counts, setCounts] = useState({});
    const navigate = useNavigate();

    const refresh = useCallback(async () => {
        // טען קטגוריות (מה־service המאוחד – HTTP או local)
        const data = await categoriesSvc.getAll();
        const cats = Array.isArray(data) ? data : [];
        setCategories(cats);

        // ספר מילים בכל קטגוריה באופן אסינכרוני
        const pairs = await Promise.all(
            cats.map(async (c) => {
                try {
                    const w = await wordsSvc.list(c);
                    return [c, Array.isArray(w) ? w.length : 0];
                } catch {
                    return [c, 0];
                }
            })
        );
        const map = Object.fromEntries(pairs);
        setCounts(map);

        // נקה בחירה אם הקטגוריה כבר לא קיימת / ריקה
        if (category && (!map[category] || !cats.includes(category))) {
            setCategory("");
        }
    }, [category]);

    useEffect(() => {
        // טעינה ראשונית + האזנה לשינויים מאזור הניהול
        refresh();
        const handler = () => refresh();
        window.addEventListener("categories-changed", handler);
        return () => window.removeEventListener("categories-changed", handler);
    }, [refresh]);

    function handleStart(e) {
        e.preventDefault();
        const nick = (nickname || "").trim();
        if (!nick) return toastBus.show("Please enter a nickname.", "warning");
        if (!category) return toastBus.show("Please choose a category.", "warning");
        if (!counts[category]) {
            return toastBus.show("This category has no words yet.", "warning");
        }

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

                        <div className="col-12">
                            <label className="form-label">Category</label>
                            <select
                                className="form-select"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                            >
                                <option value="">Choose…</option>
                                {categories.map((c) => {
                                    const empty = !counts[c];
                                    return (
                                        <option key={c} value={c} disabled={empty}>
                                            {c}
                                            {empty ? " (empty)" : ""}
                                        </option>
                                    );
                                })}
                            </select>

                            <div className="form-text">Categories with 0 words are disabled.</div>

                            {categories.length === 0 && (
                                <div className="alert alert-light border mt-2 mb-0">
                                    No categories yet — add some in{" "}
                                    <a className="alert-link" href="/admin">Admin</a>.
                                </div>
                            )}
                        </div>

                        <div className="col-12 d-flex gap-2">
                            <button className="btn btn-success" type="submit">
                                Start Game
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </section>
    );
}
