// src/pages/admin/WordsPanel.js
import React, { useEffect, useState, useCallback } from "react";
import { api } from "../../services/api";

export default function WordsPanel({ selected, onWordsChanged, onServerDown }) {
    const [words, setWords] = useState([]);
    const [loading, setLoading] = useState(false);
    const [form, setForm] = useState({ word: "", hint: "" });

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
            // נפילה באמצע → מודיעים לאדמין להפוך לבאנר
            onServerDown?.();
            setWords([]);
        } finally {
            setLoading(false);
        }
    }, [selected, onServerDown]);

    useEffect(() => { loadWords(); }, [loadWords]);

    const addWord = async (e) => {
        e?.preventDefault?.();
        const w = (form.word || "").trim();
        const h = (form.hint || "").trim();
        if (!selected || !w) return;

        try {
            await api.addWord(selected, w, h);
            setForm({ word: "", hint: "" });
            await loadWords();
            onWordsChanged?.();
        } catch (e) {
            onServerDown?.();
        }
    };

    const deleteWord = async (w) => {
        if (!selected || !w) return;
        try {
            await api.deleteWord(selected, w);
            await loadWords();
            onWordsChanged?.();
        } catch (e) {
            onServerDown?.();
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
                            onChange={(e) => setForm((f) => ({ ...f, word: e.target.value }))}
                            maxLength={32}
                        />
                    </div>
                    <div className="col-sm-5">
                        <input
                            className="form-control"
                            placeholder="Hint (optional)"
                            value={form.hint}
                            onChange={(e) => setForm((f) => ({ ...f, hint: e.target.value }))}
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
