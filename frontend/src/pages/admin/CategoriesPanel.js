import React, { useState, useId } from "react";
import { toastBus } from "../../components/layout/ToastCenter";

const AZ = /^[A-Za-z]+$/;

/**
 * CategoriesPanel
 * Admin panel for managing categories:
 * - Add new categories (with validation)
 * - Delete categories
 * - Select a category for word management
 * - Display word counts per category
 */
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

    const inputId = useId();
    const helpId = `${inputId}-help`;

    /** Handle add-category form submission with validations and toast feedback. */
    async function submitAdd(e) {
        e.preventDefault();
        const raw = (newCategory || "").trim().toLowerCase();

        if (raw.length === 0) {
            toastBus.warning("Category name is required.");
            return;
        }
        if (raw.length < 2 || raw.length > 20) {
            toastBus.warning("Category must be 2-20 letters.");
            return;
        }
        if (!AZ.test(raw)) {
            toastBus.warning("Category must contain English letters only (A-Z).");
            return;
        }

        try {
            setIsAdding(true);
            const res = await onAddCategory(raw);
            if (res?.ok) {
                toastBus.success("Category created successfully");
                setNewCategory("");
            } else {
                toastBus.error(res?.error || "Failed to create category");
            }
        } finally {
            setIsAdding(false);
        }
    }

    /** Handle deletion of a category with toast feedback. */
    async function handleDelete(cat) {
        try {
            setDeletingCategory(cat);
            const res = await onDeleteCategory(cat);
            if (!res || res.ok !== false) {
                toastBus.success(`Category "${cat}" deleted`);
            } else {
                toastBus.error(res.error || `Failed to delete "${cat}"`);
            }
        } catch {
            toastBus.error(`Failed to delete "${cat}"`);
        } finally {
            setDeletingCategory(null);
        }
    }

    return (
        <div className="card border-0 shadow-sm rounded-4 h-100">
            <div className="card-header bg-transparent border-bottom">
                <h5 className="m-0 d-flex align-items-center gap-2">
                    <span role="img" aria-label="categories">📁</span> <span>Categories</span>
                </h5>
            </div>

            <div className="card-body">
                <form
                    className="row g-2 align-items-stretch"
                    onSubmit={submitAdd}
                    autoComplete="off"
                    aria-label="Add new category"
                >
                    <div className="col-8">
                        <div className="input-group">
                            <label className="input-group-text" htmlFor={inputId}>A–Z</label>
                            <input
                                id={inputId}
                                name="category"
                                className="form-control"
                                placeholder="Add Category (2–20)"
                                value={newCategory}
                                onChange={(e) => setNewCategory(e.target.value)}
                                maxLength={20}
                                aria-describedby={helpId}
                                inputMode="text"
                            />
                        </div>
                        <div id={helpId} className="form-text">
                            Letters A–Z only, length 2–20. Case-insensitive.
                        </div>
                    </div>

                    <div className="col-4 d-grid align-self-start">
                        <button
                            className="btn btn-success"
                            type="submit"
                            disabled={isAdding}
                            aria-disabled={isAdding}
                        >
                            {isAdding ? "Adding…" : "Add"}
                        </button>
                    </div>
                </form>

                <hr className="my-4" />

                {categories.length === 0 ? (
                    <div
                        className="alert alert-light border mb-0"
                        role="status"
                        aria-live="polite"
                    >
                        No categories yet. Add one above.
                    </div>
                ) : (
                    <ul className="list-group" aria-label="Categories list">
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

                                <div className="btn-group" role="group" aria-label={`Actions for ${c}`}>
                                    <button
                                        type="button"
                                        className={`btn btn-sm ${
                                            selected === c ? "btn-secondary" : "btn-outline-secondary"
                                        }`}
                                        onClick={() => onSelect(c)}
                                        title="Manage words in this category"
                                        aria-pressed={selected === c}
                                    >
                                        {selected === c ? "Selected" : "Manage"}
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => handleDelete(c)}
                                        disabled={deletingCategory === c}
                                        aria-disabled={deletingCategory === c}
                                        title="Delete category and its words"
                                        aria-label={`Delete category ${c}`}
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
