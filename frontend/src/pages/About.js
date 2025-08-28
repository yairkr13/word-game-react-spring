import React from "react";
import { Link } from "react-router-dom";

/**
 * About
 * Static informational page about the project.
 * Sections included:
 * - Hero / introduction
 * - Quick Start instructions
 * - Scoring overview
 * - Feature list
 * - Tech stack details
 * - FAQ (accordion)
 * - Contributors
 */
export default function About() {
    return (
        <main className="row justify-content-center">
            <div className="col-xl-9 col-lg-10">
                {/* Hero */}
                <section className="card shadow-sm border-0 overflow-hidden mb-4">
                    <div className="card-body p-4 p-md-5">
                        <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3">
                            <div>
                                <h1 className="display-6 m-0">About the Project</h1>
                                <p className="text-muted mt-2 mb-0">
                                    A clean, educational word-game (a light mix of Hangman &amp; Wordle) built as a React SPA
                                    with a Spring REST API backend. Guess the hidden word, use hints wisely, and climb the leaderboard.
                                </p>
                            </div>

                        </div>

                        <div className="mt-3 d-flex flex-wrap gap-2">
                            <span className="badge text-bg-primary">React Router</span>
                            <span className="badge text-bg-success">Spring REST</span>
                            <span className="badge text-bg-info">SPA</span>
                            <span className="badge text-bg-secondary">Bootstrap</span>
                        </div>
                    </div>
                </section>

                {/* Quick Start + Scoring */}
                <section className="row g-4">
                    <div className="col-md-6">
                        <div className="card shadow-sm h-100">
                            <div className="card-body">
                                <h2 className="h5 mb-3">Quick Start</h2>
                                <ol className="m-0 ps-3">
                                    <li className="mb-2">Enter a unique nickname</li>
                                    <li className="mb-2">Pick a word category</li>
                                    <li className="mb-2">Guess letters or the full word</li>
                                    <li className="mb-2">Optionally use a hint (costs points)</li>
                                    <li className="mb-0">Finish fast, save score, and check the leaderboard</li>
                                </ol>
                                <div className="alert alert-info mt-3 mb-0 small">
                                    Tip: keyboard works for letter guesses; use <kbd>Enter</kbd> to submit.
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="col-md-6">
                        <div className="card shadow-sm h-100">
                            <div className="card-body">
                                <h2 className="h5 mb-3">Scoring — at a glance</h2>
                                <ul className="mb-3">
                                    <li><strong>Time</strong> matters — faster = better.</li>
                                    <li><strong>Attempts</strong> cost points — guess smart.</li>
                                    <li><strong>Hint</strong> reduces your final score.</li>
                                </ul>
                                <div className="small text-muted">
                                    The exact formula is documented in <code>README.md</code>.
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features */}
                <section className="card shadow-sm border-0 mt-4">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Features</h2>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <ul className="list-unstyled m-0">
                                    <li className="mb-2">✅ Real-time guessing with keyboard support</li>
                                    <li className="mb-2">✅ Hints system, attempts &amp; timer</li>
                                    <li className="mb-2">✅ Score persistence with graceful offline fallback</li>
                                    <li className="mb-0">✅ Responsive UI with Bootstrap</li>
                                </ul>
                            </div>
                            <div className="col-md-6">
                                <ul className="list-unstyled m-0">
                                    <li className="mb-2">✅ Leaderboard with sorting &amp; timestamps</li>
                                    <li className="mb-2">✅ Admin tools for words &amp; scores</li>
                                    <li className="mb-2">✅ Clean routing &amp; guarded flows</li>
                                    <li className="mb-0">✅ Accessible semantics (aria, roles)</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Tech Stack */}
                <section className="card shadow-sm border-0 mt-4">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Tech Stack</h2>
                        <div className="row g-4">
                            <div className="col-md-6">
                                <div className="p-3 border rounded">
                                    <div className="fw-semibold mb-2">Frontend</div>
                                    <ul className="mb-0">
                                        <li>React + React Router</li>
                                        <li>Bootstrap UI (no alerts — toasts for notifications)</li>
                                        <li>State via hooks, modular components</li>
                                    </ul>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="p-3 border rounded">
                                    <div className="fw-semibold mb-2">Backend</div>
                                    <ul className="mb-0">
                                        <li>Spring (REST)</li>
                                        <li>Java serialization for persistence (per course spec)</li>
                                        <li>Simple, well-typed JSON endpoints</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* FAQ */}
                <section className="card shadow-sm border-0 mt-4">
                    <div className="card-body">
                        <h2 className="h5 mb-3">FAQ</h2>
                        <div className="accordion" id="aboutFaq">
                            <div className="accordion-item">
                                <h2 className="accordion-header" id="faqOne">
                                    <button className="accordion-button" type="button" data-bs-toggle="collapse" data-bs-target="#faqOneCollapse" aria-expanded="true" aria-controls="faqOneCollapse">
                                        What happens if the server goes down while I finish a game?
                                    </button>
                                </h2>
                                <div id="faqOneCollapse" className="accordion-collapse collapse show" aria-labelledby="faqOne" data-bs-parent="#aboutFaq">
                                    <div className="accordion-body">
                                        You’ll see a clear error with a <strong>“Try again”</strong> button on the results screen.
                                        Click it any time to retry saving your score when the server is back.
                                    </div>
                                </div>
                            </div>

                            <div className="accordion-item">
                                <h2 className="accordion-header" id="faqTwo">
                                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faqTwoCollapse" aria-expanded="false" aria-controls="faqTwoCollapse">
                                        Can I start a new round immediately?
                                    </button>
                                </h2>
                                <div id="faqTwoCollapse" className="accordion-collapse collapse" aria-labelledby="faqTwo" data-bs-parent="#aboutFaq">
                                    <div className="accordion-body">
                                        Absolutely — return to <Link to="/" className="link-primary">Home</Link> to select a category and begin again,
                                        or jump to the <Link to="/leaderboard" className="link-primary">Leaderboard</Link> to see where you stand.
                                    </div>
                                </div>
                            </div>

                            <div className="accordion-item">
                                <h2 className="accordion-header" id="faqThree">
                                    <button className="accordion-button collapsed" type="button" data-bs-toggle="collapse" data-bs-target="#faqThreeCollapse" aria-expanded="false" aria-controls="faqThreeCollapse">
                                        How are ties in the leaderboard resolved?
                                    </button>
                                </h2>
                                <div id="faqThreeCollapse" className="accordion-collapse collapse" aria-labelledby="faqThree" data-bs-parent="#aboutFaq">
                                    <div className="accordion-body">
                                        Scores are sorted by points first; when equal, more recent submissions appear first,
                                        then by nickname (A→Z).
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contributors */}
                <section className="card shadow-sm border-0 mt-4">
                    <div className="card-body">
                        <h2 className="h5 mb-3">Contributors</h2>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <div className="border rounded p-3 h-100">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center" style={{width: 44, height: 44, fontWeight: 700}}>
                                            OS
                                        </div>
                                        <div>
                                            <div className="fw-semibold">Omer Shimoni</div>
                                            <div className="text-muted small mb-1">ID: 318201597</div>
                                            <a href="mailto:Omershi@edu.jmc.ac.il">Omershi@edu.jmc.ac.il</a>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="col-md-6">
                                <div className="border rounded p-3 h-100">
                                    <div className="d-flex align-items-center gap-3">
                                        <div className="rounded-circle bg-secondary text-white d-flex align-items-center justify-content-center" style={{width: 44, height: 44, fontWeight: 700}}>
                                            YK
                                        </div>
                                        <div>
                                            <div className="fw-semibold">Yair Krothamer</div>
                                            <div className="text-muted small mb-1">ID: 319010195</div>
                                            <a href="mailto:Yairkr@edu.jmc.ac.il">Yairkr@edu.jmc.ac.il</a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr className="my-4" />

                        <p className="mb-0 text-muted small">
                            This interface is fully responsive with Bootstrap. No <code>alert()</code> — notifications use a toast center.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
