import React from "react";

export default function About() {
    return (
        <div className="row justify-content-center">
            <div className="col-lg-8">
                <div className="card shadow-sm">
                    <div className="card-body">
                        <h1 className="h4 mb-3">About the Project</h1>
                        <p className="text-muted">
                            A simple word-game (mix of Hangman &amp; Wordle) built as a React SPA with a Spring REST API backend.
                            Players guess a hidden word from a chosen category, can request a hint, and their score is saved to a leaderboard.
                        </p>

                        <hr className="my-4" />

                        <h2 className="h5">How to Play</h2>
                        <ul className="mb-3">
                            <li>Enter a unique nickname and pick a category.</li>
                            <li>Guess a letter or the full word. You may use a hint.</li>
                            <li>Time and attempts are tracked. Final score is based on time, attempts, and hint usage.</li>
                        </ul>

                        <div className="alert alert-info">
                            <strong>Scoring:</strong> The exact formula is documented in <code>README.md</code> (time, attempts, hint usage).
                        </div>

                        <hr className="my-4" />

                        <h2 className="h5">Tech Stack</h2>
                        <ul className="mb-3">
                            <li>Frontend: React, React Router, Bootstrap</li>
                            <li>Backend: Spring (REST), Java Serialization for data storage</li>
                        </ul>

                        <hr className="my-4" />

                        <h2 className="h5">Contributors</h2>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <div className="border rounded p-3">
                                    <div className="fw-semibold">Omer Shimoni</div>
                                    <div className="text-muted small">ID: 318201597</div>
                                    <a href="mailto:Omershi@edu.jmc.ac.il">Omershi@edu.jmc.ac.il</a>
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="border rounded p-3">
                                    <div className="fw-semibold">Yair Krothamer</div>
                                    <div className="text-muted small">ID: 319010195</div>
                                    <a href="mailto:Yairkr@edu.jmc.ac.il">Yairkr@edu.jmc.ac.il</a>
                                </div>
                            </div>
                        </div>

                        <hr className="my-4" />

                        <p className="mb-0 text-muted">
                            This UI is fully responsive via Bootstrap. No <code>alert()</code> usage-notifications use a modern toast component.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
