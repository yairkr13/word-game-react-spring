// frontend/src/pages/Home.js
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import { toastBus } from "../components/layout/ToastCenter";

const NICK_RX = /^[A-Za-z][A-Za-z0-9 _-]{1,19}$/; // 2–20 תווים, מתחיל באות

export default function Home() {
    const navigate = useNavigate();

    // תמיד מתחילים ריק (לא טוענים מ-sessionStorage)
    const [nickname, setNickname] = useState("");
    const [categories, setCategories] = useState([]);   // ["animals", ...]
    const [counts, setCounts] = useState({});           // { animals: 3, ... }
    const [selected, setSelected] = useState("");

    // כש-Home נטען – ניקוי nickname מה-session
    useEffect(() => {
        sessionStorage.removeItem("nickname");
        window.dispatchEvent(new Event("nickname-changed"));
    }, []);

    // טוען קטגוריות + מפה של ספירות בקריאה אחת
    const loadAll = useCallback(async () => {
        try {
            const cats = await api.getCategories();
            const arr = Array.isArray(cats) ? cats : [];
            setCategories(arr);

            // מפה כמו { animals: 3, names: 0, ... }
            const map = (await api.getWordCounts()) || {};
            // ודא שיש מפתחות גם לקטגוריות שעדיין אין להן רשומה במפה
            const fullMap = Object.fromEntries(arr.map((c) => [c, Number(map[c] || 0)]));
            setCounts(fullMap);

            if (selected && !arr.includes(selected)) setSelected("");
        } catch {
            /* request() כבר מציג toast */
        }
    }, [selected]);

    useEffect(() => { loadAll(); }, [loadAll]);

    function startGame(e) {
        e?.preventDefault?.();

        const name = (nickname || "").trim();
        if (!NICK_RX.test(name)) {
            toastBus.show("Nickname must be 2–20 chars (letters/digits/space/-/_).", "warning");
            return;
        }
        if (!selected) {
            toastBus.show("Please choose a category.", "warning");
            return;
        }
        if ((counts[selected] || 0) === 0) {
            toastBus.show("Chosen category has no words yet.", "warning");
            return;
        }

        sessionStorage.setItem("nickname", name);
        window.dispatchEvent(new Event("nickname-changed"));
        navigate(`/game?category=${encodeURIComponent(selected)}`);
    }

    const canPlay = Boolean(nickname.trim()) && Boolean(selected) && (counts[selected] || 0) > 0;

    return (
        <div className="container py-4">
            <div className="row justify-content-center">
                <div className="col-12 col-lg-10">
                    <div className="card border-0 shadow-sm rounded-4">
                        <div className="card-body p-4 p-md-5 bg-light-subtle rounded-4">
                            <div className="d-flex align-items-center mb-2">
                                <span className="me-3" style={{ fontSize: 28 }}>🔤</span>
                                <h3 className="m-0">Welcome to the Word Game</h3>
                            </div>
                            <div className="text-muted mb-4">
                                Guess the word (mix of <em>Hangman</em> &amp; <em>Wordle</em>). Choose a category and start!
                            </div>

                            <form className="row gy-3" onSubmit={startGame}>
                                <div className="col-12">
                                    <label className="form-label">Nickname</label>
                                    <input
                                        className="form-control"
                                        placeholder="Nickname"
                                        value={nickname}
                                        onChange={(e) => setNickname(e.target.value)}
                                        maxLength={20}
                                    />
                                    <div className="form-text">Will be used for the leaderboard.</div>
                                </div>

                                <div className="col-12">
                                    <label className="form-label">Category</label>
                                    <select
                                        className="form-select"
                                        value={selected}
                                        onChange={(e) => setSelected(e.target.value)}
                                    >
                                        <option value="">Choose...</option>
                                        {categories.map((c) => {
                                            const count = counts[c] || 0;
                                            return (
                                                <option key={c} value={c} disabled={count === 0}>
                                                    {c} {count === 0 ? "(0 words)" : `(${count})`}
                                                </option>
                                            );
                                        })}
                                    </select>
                                    <div className="form-text">Categories with 0 words are disabled.</div>
                                </div>

                                <div className="col-12">
                                    <button className="btn btn-success" type="submit" disabled={!canPlay}>
                                        Start Game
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
