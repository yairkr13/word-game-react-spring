import React, { useMemo, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toastBus } from "../components/layout/ToastCenter";
import useGameEngine from "../hooks/useGameEngine";
import GameHeader from "../components/game/header/GameHeader";
import GuessPanel from "../components/game/input/GuessPanel";

function useQuery() {
    const { search } = useLocation();
    return useMemo(() => new URLSearchParams(search), [search]);
}

export default function Game() {
    const query = useQuery();
    const navigate = useNavigate();

    const category = query.get("category") || "";
    const nickname = sessionStorage.getItem("nickname") || "";

    // בדיקות רק ב-effect (לא ברנדר)
    useEffect(() => {
        if (!nickname) {
            toastBus.show("Nickname is missing. Please start from Home.", "warning");
            navigate("/");
            return;
        }
        if (!category) {
            toastBus.show("Category is missing. Please choose one.", "warning");
            navigate("/");
        }
    }, [nickname, category, navigate]);

    const goHome = useCallback(() => navigate("/"), [navigate]);

    const {
        seconds, attempts, hintUsed,
        secretWord, revealed, status, hint,
        inputRef,
        handleGuess, handleLetterGuess, handleHint, handleLeave,
        correctLetters, wrongLetters, score,
    } = useGameEngine({ nickname, category, onLeave: goHome });

    return (
        <div className="row g-3">
            <GameHeader
                nickname={nickname}
                category={category}
                seconds={seconds}
                attempts={attempts}
                score={score}
            />
            <div className="col-12">
                <GuessPanel
                    revealed={revealed}
                    hint={hint}
                    hintUsed={hintUsed}
                    status={status}
                    inputRef={inputRef}
                    onGuess={handleGuess}
                    onLetter={handleLetterGuess}
                    onHint={handleHint}
                    onLeave={handleLeave}
                    secretWord={secretWord}
                    guessedLetters={correctLetters}
                    wrongLetters={wrongLetters}
                />
                {status !== "playing" && (
                    <div className="alert alert-success mt-3 mb-0 text-center">
                        {status === "won" ? (
                            <>
                                🎉 You won! The word was <strong>{secretWord.toUpperCase()}</strong>
                                {" "}• Score: <strong>{score}</strong> 🎯
                            </>
                        ) : (
                            <>
                                Game over. The word was <strong>{secretWord.toUpperCase()}</strong>
                                {" "}• Score: <strong>{score}</strong>
                            </>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
