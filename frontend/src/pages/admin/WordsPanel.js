import React, { useEffect, useState } from "react";
import { toastBus } from "../../components/layout/ToastCenter";
import { list as listWords, add as addWord, remove as removeWord } from "../../services/wordsService";

const AZ = /^[a-z]+$/i;

export default function WordsPanel({ selected, onWordsChanged = () => {} }) {
    const [words, setWords] = useState([]);
    const [newWord, setNewWord] = useState("");
    const [newHint, setNewHint] = useState("");
    const [loadingList, setLoadingList] = useState(false);
    const [adding, setAdding] = useState(false);
    const [removing, setRemoving] = useState(null);

    // טוען רשימת מילים עבור הקטגוריה הנבחרת (ASYNC)
    useEffect(() => {
        let alive = true;
        async function load() {
            if (!selected) { setWords([]); return; }
            setLoadingList(true);
            try {
                const data = await listWords(selected);
                if (alive) setWords(Array.isArray(data) ? data : []);
            } catch (e) {
                if (alive) {
                    setWords([]);
                    toastBus.show(e?.message || "Error loading words", "warning");
                }
            } finally {
                if (alive) setLoadingList(false);
            }
        }
        load();
        return () => { alive = false; };
    }, [selected]);

    async function onAddWord(e) {
        e.preventDefault();
        if (!selected) return toastBus.show("Choose a category first.", "warning");

        const w = (newWord || "").trim().toLowerCase();
        const h = (newHint || "").trim();

        if (w.length < 2 || w.length > 20 || !AZ.test(w)) {
            return toastBus.show("Word must be 2–20 letters (A–Z).", "warning");
        }
        if (!h) return toastBus.show("Hint is required.", "warning");

        try {
            setAdding(true);
            const { ok, error } = await addWord(selected, w, h);
            if (!ok) return toastBus.show(error || "Failed to add word.", "warning");

            setNewWord("");
            setNewHint("");

            // טען מחדש אחרי הוספה
            const data = await listWords(selected);
            setWords(Array.isArray(data) ? data : []);

            onWordsChanged(); // עדכון הבאדג'ים ב־Admin
            toastBus.show("Word added.", "success");
        } finally {
            setAdding(false);
        }
    }

    async function onDeleteWord(w) {
        try {
            setRemoving(w);
            const { ok, error } = await removeWord(selected, w);
            if (!ok) {
                toastBus.show(error || "Failed to remove word.", "warning");
                return;
            }

            // טען מחדש אחרי מחיקה
            const data = await listWords(selected);
            setWords(Array.isArray(data) ? data : []);

            onWordsChanged(); // עדכון הבאדג'ים ב־Admin
            toastBus.show("Word removed.", "success");
        } finally {
            setRemoving(null);
        }
    }

    return (
        <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-transparent border-bottom">
                <h5 className="m-0 d-flex align-items-center gap-2">
                    <span>📝</span> <span>Manage Words</span>
                    {selected && (
                        <span className="badge text-bg-light border ms-2 text-capitalize">{selected}</span>
                    )}
                </h5>
            </div>

            <div className="card-body">
                {/* הוספת מילה + רמז */}
                <form className="row g-2 align-items-stretch" onSubmit={onAddWord}>
                    <div className="col-md-5">
                        <input
                            className="form-control"
                            value={newWord}
                            onChange={(e) => setNewWord(e.target.value)}
                            maxLength={20}
                            placeholder="Word (A–Z, 2–20)"
                            disabled={!selected || adding}
                        />
                    </div>
                    <div className="col-md-5">
                        <input
                            className="form-control"
                            value={newHint}
                            onChange={(e) => setNewHint(e.target.value)}
                            maxLength={80}
                            placeholder="Hint (required)"
                            disabled={!selected || adding}
                        />
                    </div>
                    <div className="col-md-2 d-grid">
                        <button className="btn btn-success" type="submit" disabled={!selected || adding}>
                            {adding ? "Adding…" : "Add"}
                        </button>
                    </div>
                </form>

                <hr className="my-3" />

                {/* רשימת מילים */}
                {!selected ? (
                    <div className="alert alert-light border mb-0">Choose a category to view its words.</div>
                ) : loadingList ? (
                    <div className="d-flex align-items-center gap-2">
                        <div className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></div>
                        <span>Loading words…</span>
                    </div>
                ) : words.length === 0 ? (
                    <div className="alert alert-light border mb-0">No words yet.</div>
                ) : (
                    <div className="table-responsive">
                        <table className="table table-sm table-hover align-middle mb-0">
                            <thead>
                            <tr>
                                <th style={{ width: "25%" }}>Word</th>
                                <th>Hint</th>
                                <th style={{ width: "1px" }}></th>
                            </tr>
                            </thead>
                            <tbody>
                            {words.map(({ word, hint }) => (
                                <tr key={word}>
                                    <td className="text-uppercase fw-semibold">{word}</td>
                                    <td className="text-muted">{hint || <em>(none)</em>}</td>
                                    <td className="text-end">
                                        <button
                                            className="btn btn-sm btn-outline-danger"
                                            onClick={() => onDeleteWord(word)}
                                            disabled={removing === word}
                                        >
                                            {removing === word ? "Deleting…" : "Delete"}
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
