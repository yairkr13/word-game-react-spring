import React from "react";
import Keyboard from "./Keyboard"; // <- חשוב

export default function GuessPanel({
                                       revealed,
                                       hint,
                                       hintUsed,
                                       status,
                                       inputRef,
                                       onGuess,
                                       onLetter,
                                       onHint,
                                       onLeave,
                                       secretWord,
                                       guessedLetters,
                                       wrongLetters,
                                   }) {
    // מאשר רק אותיות באנגלית
    function allowEnglishOnly(e) {
        const raw = e.target.value || "";
        const cleaned = raw.replace(/[^a-zA-Z]/g, "");
        if (cleaned !== raw) {
            const pos = e.target.selectionStart || cleaned.length;
            e.target.value = cleaned;
            requestAnimationFrame(() => {
                try { e.target.setSelectionRange(pos - (raw.length - cleaned.length), pos - (raw.length - cleaned.length)); } catch {}
            });
        }
    }

    // עוטף את onGuess כדי שנוכל לאכוף כללים לפני הקריאה ללוגיקה
    function handleSubmit(e) {
        e.preventDefault();
        if (status !== "playing") return;

        const value = (inputRef.current?.value || "").trim();
        if (!value) return;

        // רק אות אחת או מילה באורך מדויק — אחרת עדיין שולחים, כדי שהלוגיקה תוריד ניסיון
        onGuess(e);
    }

    return (
        <div className="card shadow-sm">
            <div className="card-body text-center">
                <h5 className="mb-3">Guess the word</h5>

                <div className="display-6 mb-3" style={{ letterSpacing: "0.15em" }}>
                    {revealed}
                </div>

                {hint && hintUsed && (
                    <div className="alert alert-warning py-2 mb-3">
                        <strong>Hint:</strong> {hint}
                    </div>
                )}

                <form className="row g-2 justify-content-center" onSubmit={handleSubmit}>
                    <div className="col-auto">
                        <input
                            ref={inputRef}
                            className="form-control"
                            placeholder={`English only — letter or ${secretWord?.length || 0}-letter word`}
                            maxLength={32}
                            disabled={status !== "playing"}
                            onInput={allowEnglishOnly}
                        />
                    </div>
                    <div className="col-auto">
                        <button className="btn btn-primary" type="submit" disabled={status !== "playing"}>
                            Guess
                        </button>
                    </div>
                    <div className="col-auto">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={onHint}
                            disabled={hintUsed || status !== "playing"}
                        >
                            {hintUsed ? "Hint used" : "Get Hint"}
                        </button>
                    </div>
                    <div className="col-auto">
                        <button type="button" className="btn btn-outline-danger" onClick={onLeave}>
                            Leave
                        </button>
                    </div>
                </form>

                {/* מקלדת וירטואלית */}
                <Keyboard
                    disabled={status !== "playing"}
                    onLetter={(ch) => onLetter && onLetter(ch)}
                    guessedLetters={guessedLetters}
                    wrongLetters={wrongLetters}
                />
            </div>
        </div>
    );
}
