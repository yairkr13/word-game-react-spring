import React, { useEffect, useMemo, useState, useId } from "react";
import { api } from "../../services/api";
import { toastBus } from "../../components/layout/ToastCenter";

const AZ = /^[A-Za-z]+$/;

export default function WordsPanel({ selected, onWordsChanged }) {
    const category = useMemo(() => (selected || "").trim().toLowerCase(), [selected]);

    const [rows, setRows] = useState([]); // [{word, hint}]
    const [loading, setLoading] = useState(false);

    const [word, setWord] = useState("");
    const [hint, setHint] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [deleting, setDeleting] = useState(null); // word being deleted

    // ids for inputs (stable, unique)
    const wordId = useId();
    const hintId = useId();

    // load words for the selected category
    useEffect(() => {
        if (!category) {
            setRows([]);
            return;
        }

        // Clear previous list immediately to avoid flashing old data
        setRows([]);
        setLoading(true);

        (async () => {
            try {
                const list = await api.getWordsByCategory(category); // 404 => []
                setRows(Array.isArray(list) ? list : []);
            } finally {
                setLoading(false);
            }
        })();
    }, [category]); // ← removed onWordsChanged to prevent unnecessary reloads

    async function handleAdd(e) {
        e?.preventDefault?.();
        if (!category) return;

        const w = (word || "").trim();
        const h = (hint || "").trim();

        if (w.length < 2 || w.length > 20 || !AZ.test(w)) {
            toastBus.show("Word must be 2–20 letters (A–Z).", "warning");
            return;
        }
        if (!h) {
            toastBus.show("Hint is required.", "warning");
            return;
        }

        try {
            setIsAdding(true);
            await api.addWord(category, w, h);
            setWord("");
            setHint("");
            await refresh();
            onWordsChanged?.();
            toastBus.show("Word added.", "success");
        } catch {
            // toast כבר מוצג מתוך request()
        } finally {
            setIsAdding(false);
        }
    }

    async function handleDelete(w) {
        if (!category || !w) return;
        try {
            setDeleting(w);
            await api.deleteWord(category, w);
            await refresh();
            onWordsChanged?.();
            toastBus.show("Word deleted.", "success");
        } catch {
            // toast מתוך request()
        } finally {
            setDeleting(null);
        }
    }

    async function refresh() {
        if (!category) return;
        setLoading(true);
        try {
            const list = await api.getWordsByCategory(category);
            setRows(Array.isArray(list) ? list : []);
        } finally {
            setLoading(false);
        }
    }

    if (!category) {
        return (
            <div className="card border-0 shadow-sm rounded-4 h-100">
                <div className="card-header bg-transparent border-bottom">
                    <h5 className="m-0 d-flex align-items-center gap-2">
                        <span role="img" aria-label="manage">📝</span> <span>Manage Words</span>
                    </h5>
                </div>
                <div className="card-body">
                    <div className="text-muted">Choose a category to view its words.</div>
                </div>
            </div>
        );
    }

    return (
        <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-transparent border-bottom d-flex align-items-center gap-2">
                <h5 className="m-0 d-flex align-items-center gap-2">
                    <span role="img" aria-label="manage">📝</span> <span>Manage Words</span>
                </h5>
                <span className="badge text-bg-secondary ms-2 text-uppercase">{category}</span>
            </div>

            <div className="card-body">
                {/* add form */}
                <form className="row g-2 align-items-stretch" onSubmit={handleAdd} autoComplete="off" aria-label="Add new word">
                    <div className="col-md-6">
                        <label htmlFor={wordId} className="form-label visually-hidden">Word (A–Z, 2–20)</label>
                        <input
                            id={wordId}
                            name="word"
                            className="form-control"
                            placeholder="Word (A–Z, 2–20)"
                            maxLength={20}
                            value={word}
                            onChange={(e) => setWord(e.target.value)}
                            aria-describedby={`${wordId}-help`}
                            inputMode="text"
                        />
                        <div id={`${wordId}-help`} className="form-text">Letters A–Z only, length 2–20.</div>
                    </div>
                    <div className="col-md-4">
                        <label htmlFor={hintId} className="form-label visually-hidden">Hint</label>
                        <input
                            id={hintId}
                            name="hint"
                            className="form-control"
                            placeholder="Hint (required)"
                            value={hint}
                            onChange={(e) => setHint(e.target.value)}
                        />
                    </div>
                    <div className="col-md-2 d-grid">
                        <button className="btn btn-success" type="submit" disabled={isAdding} aria-disabled={isAdding}>
                            {isAdding ? "Adding…" : "Add"}
                        </button>
                    </div>
                </form>

                <hr className="my-4" />

                {/* list */}
                {loading ? (
                    <div className="text-center py-4" role="status" aria-live="polite">
                        <div className="spinner-border" role="status" aria-label="Loading" />
                    </div>
                ) : rows.length === 0 ? (
                    <div className="alert alert-light border mb-0" role="status" aria-live="polite">No words yet.</div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-hover align-middle">
                            <thead className="table-light">
                            <tr>
                                <th style={{ width: "30%" }} scope="col">Word</th>
                                <th scope="col">Hint</th>
                                <th style={{ width: 120 }} scope="col" />
                            </tr>
                            </thead>
                            <tbody>
                            {rows.map((r) => (
                                <tr key={`${category}-${String(r.word).toLowerCase()}`}>
                                    <td className="text-uppercase fw-semibold">{r.word}</td>
                                    <td className="text-muted">{r.hint}</td>
                                    <td className="text-end">
                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            type="button"
                                            onClick={() => handleDelete(r.word)}
                                            disabled={deleting === r.word}
                                            aria-disabled={deleting === r.word}
                                            aria-label={`Delete word ${r.word}`}
                                        >
                                            {deleting === r.word ? "Deleting…" : "Delete"}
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
