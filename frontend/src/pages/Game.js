import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toastBus } from "../components/ToastCenter";
// בעתיד נחבר API:
// import { api } from "../services/api";
import { pickRandomByCategory } from "../services/localWords";

function useQuery() {
    const { search } = useLocation();
    return useMemo(() => new URLSearchParams(search), [search]);
}

export default function Game() {
    const query = useQuery();
    const navigate = useNavigate();
    const category = query.get("category") || "";
    const [nickname] = useState(() => sessionStorage.getItem("nickname") || "");

    const [seconds, setSeconds] = useState(0);
    const [attempts, setAttempts] = useState(0);
    const [hintUsed, setHintUsed] = useState(false);

    const [secretWord, setSecretWord] = useState(""); // יופיע באותיות גדולות
    const [revealed, setRevealed] = useState("");    // יוצג כ־"_ _ _ _"
    const [status, setStatus] = useState("playing"); // playing | won | lost
    const [hint, setHint] = useState("");

    const inputRef = useRef(null);

    // בדיקות בסיסיות בכניסה
    useEffect(() => {
        if (!nickname) {
            toastBus.show("Nickname is missing. Please start from Home.", "warning");
            navigate("/");
            return;
        }
        if (!category) {
            toastBus.show("Category is missing. Please choose one.", "warning");
            navigate("/");
            return;
        }
    }, [nickname, category, navigate]);

    // טיימר (מונה שניות כלפי מעלה)
    useEffect(() => {
        const t = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(t);
    }, []);

    // התחלת משחק עם מילה אקראית מה-Admin (localStorage) לפי קטגוריה
    useEffect(() => {
        const chosen = pickRandomByCategory(category);
        if (!chosen) {
            toastBus.show("No words found for this category. Please choose another.", "danger");
            navigate("/");
            return;
        }

        const w = String(chosen.word || "").toUpperCase();
        setSecretWord(w);
        setHint(chosen.hint || "");
        setRevealed(w.split("").map(() => "_").join(" "));
        setStatus("playing");
        setAttempts(0);
        setHintUsed(false);
        setSeconds(0);

        // ניקוי ופוקוס לשדה הקלט
        if (inputRef.current) {
            inputRef.current.value = "";
            inputRef.current.focus();
        }
    }, [category, navigate]);

    // פונקציה לעדכון תצוגת האותיות על פי ניחוש
    function revealFor(guess) {
        const word = secretWord.toUpperCase();
        // fallback: אם מסיבה כלשהי revealed ריק, נבנה מסכה בסיסית
        const baseMask = word.split("").map(() => "_").join(" ");
        let mask = (revealed || baseMask).split(" ");

        if (guess.length === 1) {
            const g = guess.toUpperCase();
            for (let i = 0; i < word.length; i++) {
                if (word[i] === g) mask[i] = g;
            }
            const joined = mask.join(" ");
            setRevealed(joined);
            if (mask.join("") === word) setStatus("won");
        } else {
            // ניחוש מילה שלמה
            if (guess.trim().toUpperCase() === word) {
                setRevealed(word.split("").join(" "));
                setStatus("won");
            } else {
                // ניתן להוסיף כאן מדיניות כישלון (מספר פסילות/חיים) בהמשך
            }
        }
    }

    function handleGuess(e) {
        e.preventDefault();
        if (status !== "playing") return;

        const val = inputRef.current?.value || "";
        const clean = val.trim();
        if (!clean) return;

        setAttempts((a) => a + 1);
        revealFor(clean);
        if (inputRef.current) {
            inputRef.current.value = "";
            inputRef.current.focus();
        }
    }

    function handleHint() {
        if (hintUsed || !secretWord) return;
        setHintUsed(true);

        // פותח אות אקראית שלא נחשפה עדיין
        const word = secretWord.toUpperCase();
        const mask = (revealed || word.split("").map(() => "_").join(" ")).split(" ");
        const hiddenIdx = mask.map((ch, i) => (ch === "_" ? i : -1)).filter((i) => i >= 0);

        if (hiddenIdx.length) {
            const i = hiddenIdx[Math.floor(Math.random() * hiddenIdx.length)];
            mask[i] = word[i];
            const joined = mask.join(" ");
            setRevealed(joined);
            if (mask.join("") === word) setStatus("won");
        }
    }

    function handleLeave() {
        // יציאה בלי רישום ל-leaderboard
        sessionStorage.removeItem("nickname");
        navigate("/");
    }

    return (
        <div className="row g-3">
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

            <div className="col-12">
                <div className="card shadow-sm">
                    <div className="card-body text-center">
                        <h5 className="mb-3">Guess the word</h5>

                        <div className="display-6 mb-3" style={{ letterSpacing: "0.15em" }}>
                            {revealed}
                        </div>

                        {/* הצגת רמז: רק לאחר לחיצה על Hint */}
                        {hint && hintUsed && (
                            <div className="alert alert-warning py-2 mb-3">
                                <strong>Hint:</strong> {hint}
                            </div>
                        )}

                        <form className="row g-2 justify-content-center" onSubmit={handleGuess}>
                            <div className="col-auto">
                                <input
                                    ref={inputRef}
                                    className="form-control"
                                    placeholder="Type a letter or the full word"
                                    maxLength={32}
                                    disabled={status !== "playing"}
                                />
                            </div>
                            <div className="col-auto">
                                <button className="btn btn-primary" type="submit" disabled={status !== "playing"}>
                                    Guess
                                </button>
                            </div>
                            <div className="col-auto">
                                <button
                                    type="button"
                                    className="btn btn-outline-secondary"
                                    onClick={handleHint}
                                    disabled={hintUsed || status !== "playing"}
                                >
                                    {hintUsed ? "Hint used" : "Get Hint"}
                                </button>
                            </div>
                            <div className="col-auto">
                                <button type="button" className="btn btn-outline-danger" onClick={handleLeave}>
                                    Leave
                                </button>
                            </div>
                        </form>

                        {status !== "playing" && (
                            <div className="alert alert-success mt-3 mb-0">
                                {status === "won" ? (
                                    <>
                                        🎉 You won! The word was <strong>{secretWord.toUpperCase()}</strong>.
                                    </>
                                ) : (
                                    <>Game over.</>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
