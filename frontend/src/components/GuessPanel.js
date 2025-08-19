import React from "react";

export default function GuessPanel({
                                       revealed,
                                       hint,
                                       hintUsed,
                                       status,
                                       inputRef,
                                       onGuess,
                                       onHint,
                                       onLeave,
                                   }) {
    return (
        <div className="card shadow-sm">
            <div className="card-body text-center">
                <h5 className="mb-3">Guess the word</h5>

                <div className="display-6 mb-3" style={{ letterSpacing: "0.15em" }}>
                    {revealed}
                </div>

                {/* מציגים את ה-Hint רק אחרי שימוש */}
                {hint && hintUsed && (
                    <div className="alert alert-warning py-2 mb-3">
                        <strong>Hint:</strong> {hint}
                    </div>
                )}

                <form className="row g-2 justify-content-center" onSubmit={onGuess}>
                    <div className="col-auto">
                        <input
                            ref={inputRef}
                            className="form-control"
                            placeholder="Type a letter or the full word"
                            maxLength={32}
                            disabled={status !== "playing"}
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
            </div>
        </div>
    );
}
