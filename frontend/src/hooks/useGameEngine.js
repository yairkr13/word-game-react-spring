import { useEffect, useRef, useState } from "react";
import { toastBus } from "../components/layout/ToastCenter";
import { api } from "../services/api";

function buildMask(word) {
    return word.split("").map(() => "_").join(" ");
}
function isSolved(mask, word) {
    return mask.split(" ").join("") === word;
}
const normalize = (s) =>
    (s || "").trim().toUpperCase().replace(/[^A-Z]/g, "");

/**
 * useGameEngine
 * Custom hook that encapsulates the main game logic:
 * - Tracks time, attempts, hint usage, score
 * - Loads random words from the API
 * - Handles guesses (letter/word)
 * - Submits scores to backend
 */
export default function useGameEngine({ nickname, category, onLeave }) {
    const [seconds, setSeconds] = useState(0);
    const [attempts, setAttempts] = useState(0);
    const [hintUsed, setHintUsed] = useState(false);

    const [secretWord, setSecretWord] = useState("");
    const [revealed, setRevealed] = useState("");
    const [status, setStatus] = useState("playing"); // "playing" | "won"
    const [hint, setHint] = useState("");

    const [score, setScore] = useState(0);
    const [correctLetters, setCorrectLetters] = useState(new Set());
    const [wrongLetters, setWrongLetters] = useState(new Set());

    const inputRef = useRef(null);
    const savedRef = useRef(false);

    // Store onLeave callback in ref to avoid unnecessary deps
    const onLeaveRef = useRef(onLeave);
    useEffect(() => {
        onLeaveRef.current = onLeave;
    }, [onLeave]);

    /** Game timer (increments seconds while playing). */
    useEffect(() => {
        if (status !== "playing") return;
        const t = setInterval(() => setSeconds((s) => s + 1), 1000);
        return () => clearInterval(t);
    }, [status]);

    /** Submit score automatically once game is won (only once). */
    useEffect(() => {
        if (status === "won" && !savedRef.current) {
            savedRef.current = true;
            (async () => {
                try {
                    await api.submitScore(nickname, score);
                } catch {}
            })();
        }
    }, [status, nickname, score]);

    /** Load new random word whenever nickname/category change. */
    useEffect(() => {
        if (!nickname || !category) return;

        (async () => {
            try {
                const chosen = await api.getRandomWord(category);
                if (!chosen || !chosen.word) {
                    toastBus.show(
                        "No words found for this category. Please choose another.",
                        "warning"
                    );
                    onLeaveRef.current?.();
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
                savedRef.current = false;

                if (inputRef.current) {
                    inputRef.current.value = "";
                    inputRef.current.focus();
                }
            } catch {
                onLeaveRef.current?.();
            }
        })();
    }, [nickname, category]);

    /**
     * Reveal letters in the mask for a given guess (letter or full word).
     * Returns object with number of new letters revealed and solved status.
     */
    function revealFor(guessRaw) {
        const word = secretWord.toUpperCase();
        const baseMask = revealed || buildMask(word);
        const maskArr = baseMask.split(" ");
        const guess = normalize(guessRaw);
        if (!guess)
            return { newlyRevealed: 0, solved: false, fullWordCorrect: false };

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

        if (guess.length === word.length) {
            if (guess === word) {
                setRevealed(word.split("").join(" "));
                setStatus("won");
                return { newlyRevealed: 0, solved: true, fullWordCorrect: true };
            }
            return { newlyRevealed: 0, solved: false, fullWordCorrect: false };
        }

        return { newlyRevealed: 0, solved: false, fullWordCorrect: false };
    }

    /** Handle single-letter guess. Updates score and game state. */
    function handleLetterGuess(letterRaw) {
        if (status !== "playing") return;
        const letter = normalize(letterRaw);
        if (!letter || letter.length !== 1) return;

        setAttempts((a) => a + 1);

        const word = secretWord.toUpperCase();
        if (word.includes(letter)) {
            setCorrectLetters((prev) => new Set(prev).add(letter));
            const { newlyRevealed, solved } = revealFor(letter);
            if (newlyRevealed > 0) setScore((s) => s + newlyRevealed * 10);
            if (solved) setScore((s) => s + Math.max(0, 100 - seconds));
        } else {
            setWrongLetters((prev) => new Set(prev).add(letter));
            setScore((s) => s - 5);
            revealFor(letter);
        }
    }

    /** Handle form submission or manual guess input (letter or word). */
    function handleGuess(e, directValue) {
        e?.preventDefault?.();
        if (status !== "playing") return;

        const raw =
            typeof directValue === "string"
                ? directValue
                : inputRef.current?.value || "";
        const clean = normalize(raw);

        if (inputRef.current) {
            inputRef.current.value = "";
            inputRef.current.focus();
        }
        if (!clean) return;

        const word = secretWord.toUpperCase();

        if (clean.length === 1) {
            handleLetterGuess(clean);
            return;
        }

        if (clean.length === word.length) {
            setAttempts((a) => a + 1);
            const { fullWordCorrect, solved } = revealFor(clean);
            if (fullWordCorrect && solved) {
                setScore((s) => s + 30 + Math.max(0, 100 - seconds));
            } else {
                setScore((s) => s - 10);
                toastBus.show("Wrong word.", "warning");
            }
            return;
        }

        // Invalid length
        setAttempts((a) => a + 1);
        setScore((s) => s - 10);
        toastBus.show(
            `Invalid length (${clean.length}). Must be exactly ${word.length}.`,
            "warning"
        );
    }

    /** Handle hint usage (costs points, only once). */
    function handleHint() {
        if (hintUsed || !secretWord || status !== "playing") return;
        setHintUsed(true);
        setScore((s) => s - 15);
        // Does not reveal letters, only enables hint text in UI
    }

    /** Leave game: clears nickname and notifies listeners. */
    function handleLeave() {
        sessionStorage.removeItem("nickname");
        window.dispatchEvent(new Event("nickname-changed"));
        onLeaveRef.current?.();
    }

    return {
        seconds,
        attempts,
        hintUsed,
        secretWord,
        revealed,
        status,
        hint,
        inputRef,
        handleGuess,
        handleLetterGuess,
        handleHint,
        handleLeave,
        correctLetters,
        wrongLetters,
        score,
    };
}
