import React, { useId } from "react";
import Keyboard from "./Keyboard";

/**
 * GuessPanel
 * Main user interaction panel for guessing letters or the full word.
 * - Displays the partially revealed word
 * - Provides input field for guesses
 * - Shows optional hint when used
 * - Renders the on-screen keyboard
 *
 * @param {Object} props
 * @param {string} props.revealed - Current revealed state of the word
 * @param {string} props.hint - Hint text for the word
 * @param {boolean} props.hintUsed - Whether the hint was already used
 * @param {string} props.status - Current game status ('playing' | 'won' | 'submitting-score' | 'score-error')
 * @param {React.RefObject<HTMLInputElement>} props.inputRef - Ref to the guess input field
 * @param {Function} props.onGuess - Callback when a guess is submitted
 * @param {Function} props.onLetter - Callback when a letter is selected via keyboard
 * @param {Function} props.onHint - Callback when hint button is pressed
 * @param {Function} props.onLeave - Callback when leave button is pressed
 * @param {string} props.secretWord - The target word being guessed
 * @param {string[]} props.guessedLetters - Letters guessed correctly so far
 * @param {string[]} props.wrongLetters - Letters guessed incorrectly so far
 */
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
    const guessId = useId();

    /**
     * Sanitizes input field to allow only English letters (A-Z).
     * Removes any invalid characters and preserves cursor position.
     */
    function allowEnglishOnly(e) {
        const raw = e.target.value || "";
        const cleaned = raw.replace(/[^a-zA-Z]/g, "");
        if (cleaned !== raw) {
            const pos = e.target.selectionStart || cleaned.length;
            e.target.value = cleaned;
            requestAnimationFrame(() => {
                try {
                    e.target.setSelectionRange(
                        pos - (raw.length - cleaned.length),
                        pos - (raw.length - cleaned.length)
                    );
                } catch {}
            });
        }
    }

    /**
     * Handles form submission for a guess.
     * Ensures game is active and input is non-empty before triggering onGuess.
     */
    function handleSubmit(e) {
        e.preventDefault();
        if (status !== "playing") return;

        const value = (inputRef.current?.value || "").trim();
        if (!value) return;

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
                        <label htmlFor={guessId} className="form-label visually-hidden">
                            Guess
                        </label>
                        <input
                            id={guessId}
                            name="guess"
                            ref={inputRef}
                            className="form-control"
                            placeholder={`English only - letter or ${secretWord?.length || 0}-letter word`}
                            maxLength={32}
                            disabled={status !== "playing"}
                            onInput={allowEnglishOnly}
                            autoComplete="off"
                            inputMode="text"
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

                <Keyboard
                    disabled={status !== "playing"}
                    onLetter={onLetter}
                    guessedLetters={new Set(guessedLetters || [])}
                    wrongLetters={new Set(wrongLetters || [])}
                />
            </div>
        </div>
    );
}
