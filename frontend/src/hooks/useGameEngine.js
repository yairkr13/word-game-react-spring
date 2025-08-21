// frontend/src/hooks/useGameEngine.js
import { useEffect, useRef, useState } from "react";
import { toastBus } from "../components/layout/ToastCenter";
import { api } from "../services/api";

function buildMask(word) { return word.split("").map(() => "_").join(" "); }
function isSolved(mask, word) { return mask.split(" ").join("") === word; }
const normalize = (s) => (s || "").trim().toUpperCase().replace(/[^A-Z]/g, "");

export default function useGameEngine({ nickname, category, onLeave }) {
    const [seconds, setSeconds] = useState(0);
    const [attempts, setAttempts] = useState(0);
    const [hintUsed, setHintUsed] = useState(false);

    const [secretWord, setSecretWord] = useState("");
    const [revealed, setRevealed] = useState("");          // ← פה הייתה הטעות
    const [status, setStatus] = useState("playing");
    const [hint, setHint] = useState("");

    // ניקוד + סטים לצביעה
    const [score, setScore] = useState(0);
    const [correctLetters, setCorrectLetters] = useState(new Set());
    const [wrongLetters, setWrongLetters] = useState(new Set());

    const inputRef = useRef(null);
    const savedRef = useRef(false);

    // טיימר
    useEffect(() => {
        if (status !== "playing") return;
        const t = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(t);
    }, [status]);

    // שמירת ניקוד לבקאנד כשמנצחים
    useEffect(() => {
        if (status === "won" && !savedRef.current) {
            savedRef.current = true;
            (async () => {
                try {
                    await api.submitScore(nickname, score); // POST /api/scores
                } catch (e) {
                    // כבר יוצג toast מתוך request(); לא עוצר את ה־UI
                }
            })();
        }
    }, [status, nickname, score]);

    // טעינת מילה אקראית מהשרת לפי קטגוריה
    useEffect(() => {
        if (!nickname || !category) return;

        (async () => {
            try {
                const chosen = await api.getRandomWord(category); // {category, word, hint}
                if (!chosen || !chosen.word) {
                    toastBus.show("No words found for this category. Please choose another.", "danger");
                    onLeave?.();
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
                setScore(0);
                setCorrectLetters(new Set());
                setWrongLetters(new Set());

                if (inputRef.current) {
                    inputRef.current.value = "";
                    inputRef.current.focus();
                }
            } catch (err) {
                // 404 או שגיאת רשת יגיעו לכאן; כבר היה toast בתוך request()
                onLeave?.();
            }
        })();
    }, [nickname, category, onLeave]);

    // מחזיר כמה אותיות נחשפו/האם נפתרה/האם המילה היתה נכונה
    function revealFor(guessRaw) {
        const word = secretWord.toUpperCase();
        const baseMask = revealed || buildMask(word);
        const maskArr = baseMask.split(" ");
        const guess = normalize(guessRaw);
        if (!guess) return { newlyRevealed: 0, solved: false, fullWordCorrect: false };

        // אות אחת
        if (guess.length === 1) {
            let newly = 0;
            for (let i = 0; i < word.length; i++) {
                if (word[i] === guess && maskArr[i] === "_") {
                    maskArr[i] = guess;
                    newly++;
                }
            }
            const joined = maskArr.join(" ");
            setRevealed(joined);
            const solved = isSolved(joined, word);
            if (solved) setStatus("won");
            return { newlyRevealed: newly, solved, fullWordCorrect: false };
        }

        // מילה מלאה באורך תקין
        if (guess.length === word.length) {
            if (guess === word) {
                setRevealed(word.split("").join(" "));
                setStatus("won");
                return { newlyRevealed: 0, solved: true, fullWordCorrect: true };
            }
            return { newlyRevealed: 0, solved: false, fullWordCorrect: false };
        }

        // אורך שגוי
        return { newlyRevealed: 0, solved: false, fullWordCorrect: false };
    }

    function handleLetterGuess(letterRaw) {
        if (status !== "playing") return;
        const letter = normalize(letterRaw);
        if (!letter || letter.length !== 1) return;

        setAttempts((a) => a + 1);

        const word = secretWord.toUpperCase();
        if (word.includes(letter)) {
            setCorrectLetters((prev) => new Set(prev).add(letter));
            const { newlyRevealed, solved } = revealFor(letter);
            if (newlyRevealed > 0) setScore((s) => s + newlyRevealed * 10); // +10 לכל אות שנחשפה
            if (solved) setScore((s) => s + Math.max(0, 100 - seconds));    // בונוס זמן
        } else {
            setWrongLetters((prev) => new Set(prev).add(letter));
            setScore((s) => s - 5); // אות שגויה
            revealFor(letter);      // יעדכן מסכה (לא משתנה בפועל) וסטטוס אם צריך
        }
    }

    function handleGuess(e, directValue) {
        e?.preventDefault?.();
        if (status !== "playing") return;

        const raw = typeof directValue === "string" ? directValue : (inputRef.current?.value || "");
        const clean = normalize(raw);

        if (inputRef.current) {
            inputRef.current.value = "";
            inputRef.current.focus();
        }
        if (!clean) return;

        const word = secretWord.toUpperCase();

        // אות אחת
        if (clean.length === 1) {
            handleLetterGuess(clean);
            return;
        }

        // מילה מלאה באורך תקין
        if (clean.length === word.length) {
            setAttempts((a) => a + 1);
            const { fullWordCorrect, solved } = revealFor(clean);
            if (fullWordCorrect && solved) {
                setScore((s) => s + 30 + Math.max(0, 100 - seconds)); // +30 + בונוס זמן
            } else {
                setScore((s) => s - 10); // מילה לא נכונה
                toastBus.show("Wrong word.", "warning");
            }
            return;
        }

        // אורך שגוי
        setAttempts((a) => a + 1);
        setScore((s) => s - 10);
        toastBus.show(`Invalid length (${clean.length}). Must be exactly ${word.length}.`, "warning");
    }

    function handleHint() {
        if (hintUsed || !secretWord || status !== "playing") return;
        setHintUsed(true);
        setScore((s) => s - 15); // עלות רמז

        const word = secretWord.toUpperCase();
        const maskArr = (revealed || buildMask(word)).split(" ");
        const hiddenIdx = maskArr.map((ch, i) => (ch === "_" ? i : -1)).filter((i) => i >= 0);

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
        window.dispatchEvent(new Event("nickname-changed"));
        onLeave?.();
    }

    return {
        seconds, attempts, hintUsed,
        secretWord, revealed, status, hint,
        inputRef,
        handleGuess, handleLetterGuess, handleHint, handleLeave,
        correctLetters, wrongLetters,
        score,
    };
}
