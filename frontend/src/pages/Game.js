import React, { useEffect, useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toastBus } from "../components/layout/ToastCenter";
import useGameEngine from "../hooks/useGameEngine";
import GameHeader from "../components/game/header/GameHeader";
import GuessPanel from "../components/game/input/GuessPanel";
import GameResult from "../components/game/GameResult";
import useQuery from "../hooks/useQuery";
import { api } from "../services/api";

const PENDING_KEY = "pendingScore";

/**
 * Game
 * Main game page wrapper.
 * - Uses useGameEngine for core logic
 * - Handles score submission and persistence
 * - Displays GuessPanel, GameHeader, GameResult
 */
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
    } = useGameEngine({ nickname, category, onLeave: goHome });

    // If score is negative at the end, mark as "lost"
    const finalStatus = status !== "playing" && Number(score) < 0 ? "lost" : status;

    /**
     * Score submission logic
     * - Submits once when game ends
     * - If server unavailable: saves pending score in localStorage
     */
    const submittedRef = useRef(false);
    const [scoreSaved, setScoreSaved] = useState(null); // null=unknown, true/false=saved/failed

    const clearPendingIfMatch = useCallback(() => {
        try {
            const raw = localStorage.getItem(PENDING_KEY);
            if (!raw) return;
            const p = JSON.parse(raw);
            if (p && p.nickname === nickname && Number(p.score) === Number(score)) {
                localStorage.removeItem(PENDING_KEY);
            }
        } catch {
            /* ignore */
        }
    }, [nickname, score]);

    useEffect(() => {
        if (status === "playing" || submittedRef.current) return;

        submittedRef.current = true;
        const doSubmit = async () => {
            try {
                await api.submitScore(nickname, score, { silent: true });
                setScoreSaved(true);
                clearPendingIfMatch();
                toastBus.show("Your score was saved. 🎉", "success");
            } catch {
                setScoreSaved(false);
                try {
                    localStorage.setItem(
                        PENDING_KEY,
                        JSON.stringify({ nickname, score, ts: Date.now() })
                    );
                } catch {
                    /* ignore */
                }
                toastBus.show(
                    "Could not save your score because the server is unavailable. You can try again later.",
                    "danger"
                );
            }
        };
        void doSubmit();
    }, [status, nickname, score, clearPendingIfMatch]);

    /** Manual retry handler for score submission */
    const retrySave = useCallback(async () => {
        try {
            await api.submitScore(nickname, score, { silent: true });
            setScoreSaved(true);
            clearPendingIfMatch();
            toastBus.show("Your score was saved. 🎉", "success");
        } catch {
            setScoreSaved(false);
            toastBus.show("Still couldn't save your score. The server seems down.", "danger");
        }
    }, [nickname, score, clearPendingIfMatch]);

    return (
        <div className="row g-3">
            {/* Top header with stats */}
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
                    status={status} // original status used to disable inputs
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
                            status={finalStatus} // adjusted status for "lost"
                            secretWord={secretWord}
                            score={score}
                        />

                        {/* Inline retry banner if saving failed */}
                        {scoreSaved === false && (
                            <div
                                className="alert alert-danger mt-3 d-flex align-items-center"
                                role="alert"
                            >
                <span className="me-2">
                  We couldn't save your score (server seems down).
                </span>
                                <button
                                    className="btn btn-outline-light btn-sm ms-auto"
                                    onClick={retrySave}
                                >
                                    Try again
                                </button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
