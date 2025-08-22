// frontend/src/pages/Game.js
import React, { useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toastBus } from "../components/layout/ToastCenter";
import useGameEngine from "../hooks/useGameEngine";
import GameHeader from "../components/game/header/GameHeader";
import GuessPanel from "../components/game/input/GuessPanel";
import GameResult from "../components/game/GameResult";
import useQuery from "../hooks/useQuery";

export default function Game() {
    const query = useQuery();
    const navigate = useNavigate();

    const category = query.get("category") || "";
    const nickname = sessionStorage.getItem("nickname") || "";

    const goHome = useCallback(() => navigate("/"), [navigate]);

    const redirectHome = useCallback(
        (msg) => {
            toastBus.show(msg, "warning");
            goHome();
        },
        [goHome]
    );

    useEffect(() => {
        if (!nickname) return redirectHome("Nickname is missing. Please start from Home.");
        if (!category) return redirectHome("Category is missing. Please choose one.");
    }, [nickname, category, redirectHome]);

    const {
        seconds, attempts, hintUsed,
        secretWord, revealed, status, hint,
        inputRef,
        handleGuess, handleLetterGuess, handleHint, handleLeave,
        correctLetters, wrongLetters, score,
    } = useGameEngine({ nickname, category, onLeave: goHome });

    // אם המשחק הסתיים והניקוד שלילי – מציגים lost במקום won
    const finalStatus =
        status !== "playing" && Number(score) < 0 ? "lost" : status;

    return (
        <div className="row g-3">
            {/* מציגים את score הגולמי (כולל שלילי) */}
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
                    status={status}            // הסטטוס המקורי נשאר לקלט/השבתות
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
                    <GameResult
                        status={finalStatus}      // לתצוגה – לוקחים את הסטטוס המתוקן
                        secretWord={secretWord}
                        score={score}
                    />
                )}
            </div>
        </div>
    );
}
