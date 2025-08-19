import { useEffect, useRef, useState } from "react";
import { toastBus } from "../components/ToastCenter";
import { pickRandomByCategory } from "../services/localWords";

function buildMask(word) {
    return word.split("").map(() => "_").join(" ");
}
function isSolved(mask, word) {
    return mask.split(" ").join("") === word;
}

export default function useGameEngine({ nickname, category, onLeave }) {
    const [seconds, setSeconds] = useState(0);
    const [attempts, setAttempts] = useState(0);
    const [hintUsed, setHintUsed] = useState(false);

    const [secretWord, setSecretWord] = useState(""); // UPPERCASE
    const [revealed, setRevealed] = useState("");    // "_ _ _"
    const [status, setStatus] = useState("playing"); // playing | won | lost (בינתיים לא משתמשים ב-lost)
    const [hint, setHint] = useState("");

    const inputRef = useRef(null);

    // טיימר
    useEffect(() => {
        const t = setInterval(() => setSeconds(s => s + 1), 1000);
        return () => clearInterval(t);
    }, []);

    // פתיחת סשן משחק והגרלת מילה
    useEffect(() => {
        if (!nickname || !category) return; // בדיקות נעשות בקונטיינר, כאן רק הגנה
        const chosen = pickRandomByCategory(category);
        if (!chosen) {
            toastBus.show("No words found for this category. Please choose another.", "danger");
            onLeave?.(); // חזרה למסך הבית
            return;
        }
        const w = String(chosen.word || "").toUpperCase();
        setSecretWord(w);
        setHint(chosen.hint || "");
        setRevealed(buildMask(w));
        setStatus("playing");
        setAttempts(0);
        setHintUsed(false);
        setSeconds(0);
        if (inputRef.current) {
            inputRef.current.value = "";
            inputRef.current.focus();
        }
    }, [nickname, category, onLeave]);

    // לוגיקת ניחוש
    function revealFor(guessRaw) {
        const word = secretWord.toUpperCase();
        const baseMask = revealed || buildMask(word);
        let maskArr = baseMask.split(" ");

        const guess = (guessRaw || "").trim();
        if (!guess) return;

        if (guess.length === 1) {
            const g = guess.toUpperCase();
            for (let i = 0; i < word.length; i++) {
                if (word[i] === g) maskArr[i] = g;
            }
            const joined = maskArr.join(" ");
            setRevealed(joined);
            if (isSolved(joined, word)) setStatus("won");
        } else {
            // ניחוש מילה שלמה
            if (guess.toUpperCase() === word) {
                setRevealed(word.split("").join(" "));
                setStatus("won");
            } else {
                // כאן אפשר להוסיף ספירת טעויות/חיים אם תרצה
            }
        }
    }

    function handleGuess(e) {
        e?.preventDefault?.();
        if (status !== "playing") return;
        const val = inputRef.current?.value || "";
        const clean = val.trim();
        if (!clean) return;
        setAttempts(a => a + 1);
        revealFor(clean);
        if (inputRef.current) {
            inputRef.current.value = "";
            inputRef.current.focus();
        }
    }

    function handleHint() {
        if (hintUsed || !secretWord || status !== "playing") return;
        setHintUsed(true);

        const word = secretWord.toUpperCase();
        const maskArr = (revealed || buildMask(word)).split(" ");
        const hiddenIdx = maskArr.map((ch, i) => (ch === "_" ? i : -1)).filter(i => i >= 0);

        if (hiddenIdx.length) {
            const i = hiddenIdx[Math.floor(Math.random() * hiddenIdx.length)];
            maskArr[i] = word[i];
            const joined = maskArr.join(" ");
            setRevealed(joined);
            if (isSolved(joined, word)) setStatus("won");
        }
    }

    function handleLeave() {
        sessionStorage.removeItem("nickname");
        onLeave?.();
    }

    return {
        // state
        seconds, attempts, hintUsed,
        secretWord, revealed, status, hint,
        // refs
        inputRef,
        // actions
        handleGuess, handleHint, handleLeave,
    };
}
