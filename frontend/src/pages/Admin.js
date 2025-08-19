import React, { useEffect, useState } from "react";
import { toastBus } from "../components/ToastCenter";

// קטגוריות (localStorage זמני עד backend)
import { getAll as getCategories, add as addCategory, remove as removeCategory } from "../services/localCategories";

// מילים לפי קטגוריה (localStorage זמני עד backend)
import { listWords, addWord, removeWord, removeCategory as removeWordsByCategory } from "../services/localWords";

const AZ = /^[a-z]+$/i;

export default function Admin() {
    // --- קטגוריות ---
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState("");

    function refreshCategories() {
        setCategories(getCategories());
    }

    useEffect(() => {
        refreshCategories();
    }, []);

    function onAddCategory(e) {
        e.preventDefault();
        const name = (newCategory || "").trim().toLowerCase();

        if (name.length < 2 || name.length > 20 || !AZ.test(name)) {
            return toastBus.show("Category must be 2–20 letters (A–Z).", "warning");
        }

        const { ok, error } = addCategory(name);
        if (!ok) return toastBus.show(error || "Failed to add category.", "warning");

        setNewCategory("");
        refreshCategories();
        toastBus.show("Category added.", "success");
    }

    function onDeleteCategory(cat) {
        // מוחקים גם את המילים של הקטגוריה
        removeWordsByCategory(cat);
        removeCategory(cat);
        if (selected === cat) {
            setSelected("");
            setWords([]);
        }
        refreshCategories();
        toastBus.show("Category removed (and its words).", "success");
    }

    // --- מילים לפי קטגוריה ---
    const [selected, setSelected] = useState("");
    const [words, setWords] = useState([]);
    const [newWord, setNewWord] = useState("");
    const [newHint, setNewHint] = useState("");

    // בכל שינוי קטגוריה נבחרת – טען מילים שלה
    useEffect(() => {
        if (!selected) {
            setWords([]);
            return;
        }
        setWords(listWords(selected));
    }, [selected]);

    function onAddWord(e) {
        e.preventDefault();
        if (!selected) return toastBus.show("Choose a category first.", "warning");

        const w = (newWord || "").trim().toLowerCase();
        const h = (newHint || "").trim();

        if (w.length < 2 || w.length > 20 || !AZ.test(w)) {
            return toastBus.show("Word must be 2–20 letters (A–Z).", "warning");
        }
        if (!h) {
            return toastBus.show("Hint is required.", "warning");
        }

        const { ok, error } = addWord(selected, w, h);
        if (!ok) return toastBus.show(error || "Failed to add word.", "warning");

        setNewWord("");
        setNewHint("");
        setWords(listWords(selected));
        toastBus.show("Word added.", "success");
    }

    function onDeleteWord(w) {
        removeWord(selected, w);
        setWords(listWords(selected));
        toastBus.show("Word removed.", "success");
    }

    return (
        <div className="row g-3">
            {/* בלוק ניהול קטגוריות */}
            <div className="col-md-6">
                <div className="card shadow-sm h-100">
                    <div className="card-body">
                        <h5 className="card-title mb-3">Add Category</h5>
                        <form className="row g-2" onSubmit={onAddCategory}>
                            <div className="col-8">
                                <input
                                    className="form-control"
                                    placeholder="e.g. animals"
                                    value={newCategory}
                                    onChange={(e) => setNewCategory(e.target.value)}
                                    maxLength={20}
                                />
                                <div className="form-text">Letters A–Z only, 2–20 chars.</div>
                            </div>
                            <div className="col-4 d-grid">
                                <button className="btn btn-primary" type="submit">Add</button>
                            </div>
                        </form>

                        <hr className="my-4" />

                        <h5 className="card-title mb-3">Categories</h5>
                        {categories.length === 0 ? (
                            <div className="text-muted">No categories yet.</div>
                        ) : (
                            <ul className="list-group">
                                {categories.map((c) => (
                                    <li key={c} className="list-group-item d-flex justify-content-between align-items-center">
                                        {c}
                                        <div className="btn-group">
                                            <button
                                                className="btn btn-sm btn-outline-secondary"
                                                onClick={() => setSelected(c)}
                                            >
                                                Manage
                                            </button>
                                            <button
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => onDeleteCategory(c)}
                                            >
                                                Delete
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>
                </div>
            </div>

            {/* בלוק ניהול מילים לפי קטגוריה */}
            <div className="col-md-6">
                <div className="card shadow-sm h-100">
                    <div className="card-body">
                        <h5 className="card-title mb-3">
                            Manage Words {selected ? <span className="badge text-bg-secondary ms-2">{selected}</span> : null}
                        </h5>

                        {/* בחירת קטגוריה */}
                        <div className="row g-2 align-items-end mb-2">
                            <div className="col-md-6">
                                <label className="form-label">Category</label>
                                <select
                                    className="form-select"
                                    value={selected}
                                    onChange={(e) => setSelected(e.target.value)}
                                >
                                    <option value="">Choose…</option>
                                    {categories.map(c => <option key={c} value={c}>{c}</option>)}
                                </select>
                            </div>
                        </div>

                        {/* הוספת מילה + hint */}
                        <form className="row g-2 align-items-end" onSubmit={onAddWord}>
                            <div className="col-md-5">
                                <label className="form-label">Word (A–Z, 2–20)</label>
                                <input
                                    className="form-control"
                                    value={newWord}
                                    onChange={(e) => setNewWord(e.target.value)}
                                    maxLength={20}
                                    placeholder="e.g. tiger"
                                    disabled={!selected}
                                />
                            </div>
                            <div className="col-md-5">
                                <label className="form-label">Hint (required)</label>
                                <input
                                    className="form-control"
                                    value={newHint}
                                    onChange={(e) => setNewHint(e.target.value)}
                                    maxLength={80}
                                    placeholder="e.g. big cat"
                                    disabled={!selected}
                                />
                            </div>
                            <div className="col-md-2 d-grid">
                                <button className="btn btn-primary" type="submit" disabled={!selected}>Add</button>
                            </div>
                        </form>

                        <hr className="my-4" />

                        {/* רשימת מילים */}
                        {selected ? (
                            words.length === 0 ? (
                                <div className="text-muted">No words yet.</div>
                            ) : (
                                <ul className="list-group">
                                    {words.map(({ word, hint }) => (
                                        <li key={word} className="list-group-item d-flex justify-content-between align-items-start">
                                            <div>
                                                <div className="fw-semibold text-uppercase">{word}</div>
                                                <div className="text-muted small">Hint: {hint || <em>(none)</em>}</div>
                                            </div>
                                            <button className="btn btn-sm btn-outline-danger" onClick={() => onDeleteWord(word)}>
                                                Delete
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )
                        ) : (
                            <div className="text-muted">Choose a category to view its words.</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
