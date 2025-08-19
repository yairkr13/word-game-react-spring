import React, { useMemo, useEffect, useCallback } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toastBus } from "../components/ToastCenter";
import useGameEngine from "../hooks/useGameEngine";
import GameHeader from "../components/GameHeader";
import GuessPanel from "../components/GuessPanel";

function useQuery() {
    const { search } = useLocation();
    return useMemo(() => new URLSearchParams(search), [search]);
}

export default function Game() {
    const query = useQuery();
    const navigate = useNavigate();

    const category = query.get("category") || "";
    const nickname = sessionStorage.getItem("nickname") || "";

    // אל תקרא navigate ברנדר — רק ב-effect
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
        handleGuess, handleHint, handleLeave,
    } = useGameEngine({
        nickname,
        category,
        onLeave: goHome, // פונקציה יציבה
    });

    return (
        <div className="row g-3">
            <GameHeader
                nickname={nickname}
                category={category}
                seconds={seconds}
                attempts={attempts}
            />
            <div className="col-12">
                <GuessPanel
                    revealed={revealed}
                    hint={hint}
                    hintUsed={hintUsed}
                    status={status}
                    inputRef={inputRef}
                    onGuess={handleGuess}
                    onHint={handleHint}
                    onLeave={handleLeave}
                    secretWord={secretWord}
                />
                {status !== "playing" && (
                    <div className="alert alert-success mt-3 mb-0 text-center">
                        {status === "won"
                            ? <>🎉 You won! The word was <strong>{secretWord.toUpperCase()}</strong>.</>
                            : <>Game over.</>}
                    </div>
                )}
            </div>
        </div>
    );
}
