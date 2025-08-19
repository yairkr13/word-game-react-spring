import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toastBus } from "../components/ToastCenter";
// בעתיד נחבר API:
// import { api } from "../services/api";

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

    // בינתיים מילה מדומה עד לחיבור backend
    const [secretWord, setSecretWord] = useState("REACT");
    const [revealed, setRevealed] = useState("_ _ _ _ _"); // מוצג כמו _ _ _ _ _
    const [status, setStatus] = useState("playing"); // playing | won | lost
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

    // טיימר פשוט (שניות למעלה)
    useEffect(() => {
        const t = setInterval(() => setSeconds(s => s + 1), 1000);
        return () => clearInterval(t);
    }, []);

    // פונקציה לעדכון תצוגת האותיות
    function revealFor(guess) {
        const word = secretWord.toUpperCase();

        let mask = revealed.split(" ");
        if (guess.length === 1) {
            const g = guess.toUpperCase();
            for (let i = 0; i < word.length; i++) {
                if (word[i] === g) mask[i] = g;
            }
            setRevealed(mask.join(" "));
            if (mask.join("") === word) setStatus("won");
        } else {
            // ניחוש מילה שלמה
            if (guess.trim().toUpperCase() === word) {
                setRevealed(word.split("").join(" "));
                setStatus("won");
            } else {
                // אפשר להחליט על מדיניות כישלון כשנחבר backend/חוקים
            }
        }
    }

    function handleGuess(e) {
        e.preventDefault();
        if (status !== "playing") return;

        const val = inputRef.current?.value || "";
        const clean = val.trim();
        if (!clean) return;

        setAttempts(a => a + 1);
        revealFor(clean);
        inputRef.current.value = "";
    }

    function handleHint() {
        if (hintUsed) return;
        setHintUsed(true);
        // הדגמה: פותח אות אקראית שלא נחשפה עדיין
        const word = secretWord.toUpperCase();
        const mask = revealed.split(" ");
        const hiddenIdx = mask.map((ch, i) => (ch === "_" ? i : -1)).filter(i => i >= 0);
        if (hiddenIdx.length) {
            const i = hiddenIdx[Math.floor(Math.random() * hiddenIdx.length)];
            mask[i] = word[i];
            setRevealed(mask.join(" "));
            if (mask.join("") === word) setStatus("won");
        }
    }

    function handleLeave() {
        // לפי הדרישה: יציאה בלי רישום ב-leaderboard
        sessionStorage.removeItem("nickname"); // נאפס בסוף/ביציאה
        navigate("/");
    }

    // בהמשך: כשנחבר backend:
    // useEffect(() => {
    //   async function startGame() {
    //     try {
    //       const data = await api.drawWord(category); // { word, hint? }
    //       const w = (data?.word || "").toUpperCase();
    //       setSecretWord(w);
    //       setRevealed(w.split("").map(() => "_").join(" "));
    //     } catch (_) {
    //       // Toast כבר מגיע מ-api.js
    //       navigate("/");
    //     }
    //   }
    //   startGame();
    // }, [category, navigate]);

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

                        <form className="row g-2 justify-content-center" onSubmit={handleGuess}>
                            <div className="col-auto">
                                <input
                                    ref={inputRef}
                                    className="form-control"
                                    placeholder="Type a letter or the full word"
                                    maxLength={20}
                                />
                            </div>
                            <div className="col-auto">
                                <button className="btn btn-primary" type="submit">Guess</button>
                            </div>
                            <div className="col-auto">
                                <button type="button" className="btn btn-outline-secondary" onClick={handleHint} disabled={hintUsed}>
                                    {hintUsed ? "Hint used" : "Get Hint"}
                                </button>
                            </div>
                            <div className="col-auto">
                                <button type="button" className="btn btn-outline-danger" onClick={handleLeave}>Leave</button>
                            </div>
                        </form>

                        {status !== "playing" && (
                            <div className="alert alert-success mt-3 mb-0">
                                {status === "won"
                                    ? <>🎉 You won! The word was <strong>{secretWord.toUpperCase()}</strong>.</>
                                    : <>Game over.</>}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
