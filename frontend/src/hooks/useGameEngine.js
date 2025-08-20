import { useEffect, useRef, useState } from "react";
import { toastBus } from "../components/layout/ToastCenter";
import { pickRandomByCategory } from "../services/localWords";

function buildMask(word) { return word.split("").map(() => "_").join(" "); }
function isSolved(mask, word) { return mask.split(" ").join("") === word; }

const normalize = (s) => (s || "").trim().toUpperCase().replace(/[^A-Z]/g, "");

export default function useGameEngine({ nickname, category, onLeave }) {
    const [seconds, setSeconds] = useState(0);
    const [attempts, setAttempts] = useState(0);
    const [hintUsed, setHintUsed] = useState(false);

    const [secretWord, setSecretWord] = useState("");
    const [revealed, setRevealed] = useState("");
    const [status, setStatus] = useState("playing");
    const [hint, setHint] = useState("");

    // ✅ חדשים – לניהול אותיות נכונות/שגויות
    const [correctLetters, setCorrectLetters] = useState(new Set());
    const [wrongLetters, setWrongLetters] = useState(new Set());

    const inputRef = useRef(null);

    // טיימר
    useEffect(() => {
        if (status !== "playing") return;
        const t = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(t);
    }, [status]);

    // התחלת משחק
    useEffect(() => {
        if (!nickname || !category) return;
        const chosen = pickRandomByCategory(category);
        if (!chosen) {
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
        setCorrectLetters(new Set());
        setWrongLetters(new Set());

        if (inputRef.current) {
            inputRef.current.value = "";
            inputRef.current.focus();
        }
    }, [nickname, category, onLeave]);

    function revealFor(guessRaw) {
        const word = secretWord.toUpperCase();
        const baseMask = revealed || buildMask(word);
        let maskArr = baseMask.split(" ");

        const guess = normalize(guessRaw);
        if (!guess) return;

        if (guess.length === 1) {
            const g = guess;
            for (let i = 0; i < word.length; i++) {
                if (word[i] === g) maskArr[i] = g;
            }
            const joined = maskArr.join(" ");
            setRevealed(joined);
            if (isSolved(joined, word)) setStatus("won");
        } else {
            if (guess === word) {
                setRevealed(word.split("").join(" "));
                setStatus("won");
            }
        }
    }

    // 👇 מקלדת וירטואלית
    function handleLetterGuess(letterRaw) {
        if (status !== "playing") return;
        const letter = normalize(letterRaw);
        if (!letter || letter.length !== 1) return;

        setAttempts((a) => a + 1);

        const word = secretWord.toUpperCase();
        if (word.includes(letter)) {
            setCorrectLetters((prev) => new Set(prev).add(letter));
        } else {
            setWrongLetters((prev) => new Set(prev).add(letter));
        }

        revealFor(letter);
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

        // מילה באורך מתאים
        if (clean.length === word.length) {
            setAttempts((a) => a + 1);
            if (clean === word) {
                setRevealed(word.split("").join(" "));
                setStatus("won");
            } else {
                toastBus.show("Wrong word.", "warning");
            }
            return;
        }

        // מילה באורך שגוי
        setAttempts((a) => a + 1);
        toastBus.show(`Invalid length (${clean.length}). Must be ${word.length}.`, "warning");
    }

    function handleHint() {
        if (hintUsed || !secretWord || status !== "playing") return;
        setHintUsed(true);

        const word = secretWord.toUpperCase();
        const maskArr = (revealed || buildMask(word)).split(" ");
        const hiddenIdx = maskArr
            .map((ch, i) => (ch === "_" ? i : -1))
            .filter((i) => i >= 0);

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
        handleGuess,
        handleLetterGuess,
        handleHint,
        handleLeave,
        correctLetters,
        wrongLetters,
    };
}
