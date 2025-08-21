import React, { useState } from "react";

export default function CategoriesPanel({
                                            categories,
                                            onAddCategory,
                                            onDeleteCategory,
                                            selected,
                                            onSelect,
                                            countFor,
                                        }) {
    const [newCategory, setNewCategory] = useState("");
    const [isAdding, setIsAdding] = useState(false);
    const [deletingCategory, setDeletingCategory] = useState(null);

    async function submitAdd(e) {
        e.preventDefault();
        const name = newCategory.trim().toLowerCase();
        if (!name) return;
        try {
            setIsAdding(true);
            const res = await onAddCategory(name);
            if (res?.ok) setNewCategory("");
        } finally {
            setIsAdding(false);
        }
    }

    async function handleDelete(cat) {
        try {
            setDeletingCategory(cat);
            await onDeleteCategory(cat);
        } finally {
            setDeletingCategory(null);
        }
    }

    return (
        <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-transparent border-bottom">
                <h5 className="m-0 d-flex align-items-center gap-2">
                    <span>📁</span> <span>Categories</span>
                </h5>
            </div>

            <div className="card-body">
                <form className="row g-2 align-items-stretch" onSubmit={submitAdd}>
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
                    </div>
                    <div className="col-4 d-grid align-self-start">
                        <button className="btn btn-success" type="submit" disabled={isAdding}>
                            {isAdding ? "Adding…" : "Add"}
                        </button>
                    </div>
                </form>

                <hr className="my-4" />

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
                                    <span className="badge rounded-pill text-bg-secondary">
                                        {countFor(c)}
                                    </span>
                                </div>

                                <div className="btn-group">
                                    <button
                                        type="button"
                                        className={`btn btn-sm ${
                                            selected === c ? "btn-secondary" : "btn-outline-secondary"
                                        }`}
                                        onClick={() => onSelect(c)}
                                        title="Manage words in this category"
                                    >
                                        {selected === c ? "Selected" : "Manage"}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => handleDelete(c)}
                                        disabled={deletingCategory === c}
                                        title="Delete category and its words"
                                    >
                                        {deletingCategory === c ? "Deleting…" : "Delete"}
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
