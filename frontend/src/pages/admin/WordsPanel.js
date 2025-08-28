// src/pages/admin/WordsPanel.js
import React, { useEffect, useState, useCallback } from "react";
import { api } from "../../services/api";
import { toastBus } from "../../components/layout/ToastCenter";

export default function WordsPanel({ selected, onWordsChanged, onServerDown }) {
    const [words, setWords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ word: "", hint: "" });

    // מזהה “שרת נפל” אמיתי (רשת/5xx)
    const isServerDown = (e) => !e?.status || e.status >= 500;

    const loadWords = useCallback(async () => {
        if (!selected) {
            setWords([]);
            return;
        }
        setLoading(true);
        try {
            const list = await api.getWordsByCategory(selected);
            setWords(Array.isArray(list) ? list : []);
        } catch (e) {
            // 404 על טעינה = אין מילים בקטגוריה → לא באנר
            if (e?.status === 404) {
                setWords([]);
            } else if (isServerDown(e)) {
                onServerDown?.();
                setWords([]);
            } else {
                // שגיאה רכה אחרת בטעינה
                toastBus.warning(e.friendly || "Could not load words.");
            }
        } finally {
            setLoading(false);
        }
    }, [selected, onServerDown]);

    useEffect(() => {
        // ה־Promise לא מנוהל בכוונה → מסמנים זאת עם void
        void loadWords();
    }, [loadWords]);

    const addWord = async (ev) => {
        ev?.preventDefault?.();
        const w = (form.word || "").trim();
        const h = (form.hint || "").trim();

        if (!selected) return;

        // ✅ ולידציה בצד לקוח
        if (!w) {
            toastBus.warning("Word is required.");
            return;
        }
        if (!h) {
            toastBus.warning("Hint is required.");
            return;
        }

        try {
            await api.addWord(selected, w, h);
            toastBus.success("Word added");

            // מעדכנים אובייקט ישירות (לא updater function) כדי למנוע רעש טיפוסים
            setForm({ word: "", hint: "" });

            await loadWords();
            onWordsChanged?.();
        } catch (e) {
            // ❗ שגיאה לוגית → טוסט כתום, לא באנר
            if (e?.status === 400 || e?.status === 409) {
                toastBus.warning(e.friendly || "Invalid input");
                return;
            }
            // 🔴 שרת/רשת למטה → באנר
            if (isServerDown(e)) onServerDown?.();
            else toastBus.error(e.friendly || "Unexpected error");
        }
    };

    const deleteWord = async (wordToDelete) => {
        if (!selected || !wordToDelete) return;
        try {
            await api.deleteWord(selected, wordToDelete);
            toastBus.success("Word deleted");
            await loadWords();
            onWordsChanged?.();
        } catch (e) {
            if (e?.status === 400 || e?.status === 409) {
                // ❗ שגיאה לוגית → טוסט כתום
                toastBus.warning(e.friendly || "Invalid request");
                return;
            }
            if (isServerDown(e)) onServerDown?.();
            else toastBus.error(e.friendly || "Unexpected error");
        }
    };

    if (!selected) {
        return (
            <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-header bg-white fw-semibold">Manage Words</div>
                <div className="card-body">
                    <p className="text-muted m-0">Choose a category to view its words.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-white fw-semibold">Manage Words</div>
            <div className="card-body">
                {/* Add form */}
                <form className="row g-2 mb-3" onSubmit={addWord} autoComplete="off">
                    <div className="col-sm-5">
                        <input
                            className="form-control"
                            placeholder="Word"
                            value={form.word}
                            onChange={(e) => setForm({ ...form, word: e.target.value })}
                            maxLength={32}
                        />
                    </div>
                    <div className="col-sm-5">
                        <input
                            className="form-control"
                            placeholder="Hint (required)"
                            value={form.hint}
                            onChange={(e) => setForm({ ...form, hint: e.target.value })}
                            maxLength={64}
                        />
                    </div>
                    <div className="col-sm-2 d-grid">
                        <button className="btn btn-primary" type="submit" disabled={loading}>
                            Add
                        </button>
                    </div>
                </form>

                {/* Words list */}
                {loading ? (
                    <div className="text-muted">Loading…</div>
                ) : words.length === 0 ? (
                    <div className="alert alert-secondary m-0">No words yet.</div>
                ) : (
                    <div className="table-responsive">
                        <table className="table align-middle">
                            <thead>
                            <tr>
                                <th>Word</th>
                                <th>Hint</th>
                                <th style={{ width: 100 }} />
                            </tr>
                            </thead>
                            <tbody>
                            {words.map((w, i) => (
                                <tr key={`${w.word}-${i}`}>
                                    <td>{w.word}</td>
                                    <td className="text-muted">{w.hint || <em>—</em>}</td>
                                    <td className="text-end">
                                        <button
                                            className="btn btn-outline-danger btn-sm"
                                            onClick={() => deleteWord(w.word)}
                                            disabled={loading}
                                        >
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}
