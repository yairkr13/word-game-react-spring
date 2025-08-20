import React, { useEffect, useState } from "react";
import { toastBus } from "../components/layout/ToastCenter";

// קטגוריות (localStorage זמני עד backend)
import {
    getAll as getCategories,
    add as addCategory,
    remove as removeCategory,
} from "../services/localCategories";

// מילים לפי קטגוריה (localStorage זמני עד backend)
import {
    listWords,
    addWord,
    removeWord,
    removeCategory as removeWordsByCategory,
} from "../services/localWords";

const AZ = /^[a-z]+$/i;

export default function Admin() {
    // --- קטגוריות ---
    const [categories, setCategories] = useState([]);
    const [newCategory, setNewCategory] = useState("");

    function refreshCategories() {
        setCategories(getCategories());
    }
    useEffect(() => { refreshCategories(); }, []);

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
        removeWordsByCategory(cat);   // מוחק גם את המילים של הקטגוריה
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
    const [loadingList, setLoadingList] = useState(false);

    useEffect(() => {
        if (!selected) { setWords([]); return; }
        setLoadingList(true);
        const data = listWords(selected);
        setWords(Array.isArray(data) ? data : []);
        setLoadingList(false);
    }, [selected]);

    function onAddWord(e) {
        e.preventDefault();
        if (!selected) return toastBus.show("Choose a category first.", "warning");

        const w = (newWord || "").trim().toLowerCase();
        const h = (newHint || "").trim();

        if (w.length < 2 || w.length > 20 || !AZ.test(w)) {
            return toastBus.show("Word must be 2–20 letters (A–Z).", "warning");
        }
        if (!h) return toastBus.show("Hint is required.", "warning");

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

    const countFor = (c) => {
        try { return listWords(c)?.length || 0; } catch { return 0; }
    };

    return (
        <div className="row g-4">
            {/* קטגוריות */}
            <div className="col-lg-5">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                    <div className="card-header bg-transparent border-bottom">
                        <h5 className="m-0 d-flex align-items-center gap-2">
                            <span>📁</span> <span>Categories</span>
                        </h5>
                    </div>

                    <div className="card-body">
                        {/* הוספת קטגוריה */}
                        <form className="row g-2 align-items-stretch" onSubmit={onAddCategory}>
                            <div className="col-8">
                                <div className="input-group">
                                    <span className="input-group-text">A–Z</span>
                                    <input
                                        className="form-control"
                                        placeholder="Add Category (2–20)"
                                        value={newCategory}
                                        onChange={(e) => setNewCategory(e.target.value)}
                                        maxLength={20}
                                    />
                                </div>
                                <div className="form-text">Letters only. Stored lowercase.</div>
                            </div>
                            <div className="col-4 d-grid align-self-start">
                                <button className="btn btn-success" type="submit">Add</button>
                            </div>
                        </form>

                        <hr className="my-4" />

                        {/* רשימת קטגוריות */}
                        {categories.length === 0 ? (
                            <div className="alert alert-light border mb-0">
                                No categories yet. Add one above.
                            </div>
                        ) : (
                            <ul className="list-group">
                                {categories.map((c) => (
                                    <li
                                        key={c}
                                        className="list-group-item d-flex justify-content-between align-items-center"
                                    >
                                        <div className="d-flex align-items-center gap-2">
                                            <span className="text-capitalize">{c}</span>
                                            <span className="badge rounded-pill text-bg-secondary">{countFor(c)}</span>
                                        </div>
                                        <div className="btn-group">
                                            <button
                                                type="button"
                                                className={`btn btn-sm btn-outline-secondary ${selected === c ? "active" : ""}`}
                                                onClick={() => setSelected(c)}
                                                title="Manage words in this category"
                                            >
                                                Manage
                                            </button>
                                            <button
                                                type="button"
                                                className="btn btn-sm btn-outline-danger"
                                                onClick={() => onDeleteCategory(c)}
                                                title="Delete category and its words"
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

            {/* מילים */}
            <div className="col-lg-7">
                <div className="card border-0 shadow-sm rounded-4 h-100">
                    <div className="card-header bg-transparent border-bottom">
                        <h5 className="m-0 d-flex align-items-center gap-2">
                            <span>📝</span> <span>Manage Words</span>
                            {selected && (
                                <span className="badge text-bg-light border ms-2 text-capitalize">
                  {selected}
                </span>
                            )}
                        </h5>
                    </div>

                    <div className="card-body">
                        {/* בחירת קטגוריה */}
                        <div className="row g-2 mb-2">
                            <div className="col-sm-6">
                                <label className="form-label mb-1">Category</label>
                                <select
                                    className="form-select"
                                    value={selected}
                                    onChange={(e) => setSelected(e.target.value)}
                                >
                                    <option value="">Choose…</option>
                                    {categories.map((c) => (
                                        <option key={c} value={c}>{c}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        {/* הוספת מילה + רמז */}
                        <form className="row g-2 align-items-stretch" onSubmit={onAddWord}>
                            <div className="col-md-5">
                                <input
                                    className="form-control"
                                    value={newWord}
                                    onChange={(e) => setNewWord(e.target.value)}
                                    maxLength={20}
                                    placeholder="Word (A–Z, 2–20)"
                                    disabled={!selected}
                                />
                            </div>
                            <div className="col-md-5">
                                <input
                                    className="form-control"
                                    value={newHint}
                                    onChange={(e) => setNewHint(e.target.value)}
                                    maxLength={80}
                                    placeholder="Hint (required)"
                                    disabled={!selected}
                                />
                            </div>
                            <div className="col-md-2 d-grid">
                                <button className="btn btn-success" type="submit" disabled={!selected}>
                                    Add
                                </button>
                            </div>
                        </form>

                        <hr className="my-3" />

                        {/* רשימת מילים */}
                        {!selected ? (
                            <div className="alert alert-light border mb-0">
                                Choose a category to view its words.
                            </div>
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
            </div>
        </div>
    );
}
