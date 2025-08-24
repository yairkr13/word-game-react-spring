// frontend/src/pages/Game.js
import React, { useEffect, useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toastBus } from "../components/layout/ToastCenter";
import useGameEngine from "../hooks/useGameEngine";
import GameHeader from "../components/game/header/GameHeader";
import GuessPanel from "../components/game/input/GuessPanel";
import GameResult from "../components/game/GameResult";
import useQuery from "../hooks/useQuery";
import { api } from "../services/api";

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

    // Guard: nickname & category must exist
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

    // Show "lost" if game finished with negative score
    const finalStatus = status !== "playing" && Number(score) < 0 ? "lost" : status;

    /* ---------------- Save score at end-of-game ----------------
       - We attempt to submit the score once, when status turns from "playing" to another state.
       - If the server is unavailable, we show a friendly, context-specific toast and inline banner.
       - We pass { silent:true } so api.request() won't also toast a generic error.
    ------------------------------------------------------------- */
    const submittedRef = useRef(false);
    const [scoreSaved, setScoreSaved] = useState(null); // null = unknown, true/false = saved/failed

    useEffect(() => {
        // Only run when the game is NOT playing anymore, and only once
        if (status === "playing" || submittedRef.current) return;

        submittedRef.current = true; // prevent duplicate submits (e.g., StrictMode/rehydration)
        const doSubmit = async () => {
            try {
                await api.submitScore(nickname, score, { silent: true });
                setScoreSaved(true);
                toastBus.show("Your score was saved. 🎉", "success");
            } catch {
                setScoreSaved(false);
                toastBus.show(
                    "Could not save your score because the server is unavailable. You can try again later.",
                    "danger"
                );
                // Optional: keep a pending copy locally for a manual retry in the future:
                // localStorage.setItem("pendingScore", JSON.stringify({ nickname, score, ts: Date.now() }));
            }
        };
        doSubmit();
    }, [status, nickname, score]);

    // Optional manual retry handler (attach to a button if you want)
    const retrySave = useCallback(async () => {
        try {
            await api.submitScore(nickname, score, { silent: true });
            setScoreSaved(true);
            toastBus.show("Your score was saved. 🎉", "success");
        } catch {
            setScoreSaved(false);
            toastBus.show(
                "Still couldn't save your score. The server seems down.",
                "danger"
            );
        }
    }, [nickname, score]);

    return (
        <div className="row g-3">
            {/* Raw score (can be negative while playing) */}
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
                    status={status}            // original status used to disable inputs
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
                    <>
                        <GameResult
                            status={finalStatus}   // display status (adjusted)
                            secretWord={secretWord}
                            score={score}
                        />

                        {/* Inline banner to make it obvious if saving failed */}
                        {scoreSaved === false && (
                            <div className="alert alert-danger mt-3 d-flex align-items-center" role="alert">
                                <span className="me-2">We couldn't save your score now (server is down). Please try again later.</span>
                                <button className="btn btn-outline-light btn-sm ms-auto" onClick={retrySave}>
                                    Retry save
                                </button>
                            </div>
                        )}
                        {scoreSaved === true && (
                            <div className="alert alert-success mt-3" role="alert">
                                Score saved successfully.
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
