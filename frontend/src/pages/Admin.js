// src/pages/Admin.js
import React from "react";
import CategoriesPanel from "./admin/CategoriesPanel";
import WordsPanel from "./admin/WordsPanel";
import { useCategories } from "../hooks/useCategories";

export default function Admin() {
    const {
        categories,
        selected,
        setSelected,
        counts,
        addCategory,
        deleteCategory,
        bumpWordsVersion,
        serverAvailable,
        errorMsg,
        reload,
        markServerDown,  // ← חדש
    } = useCategories();

    const countFor = (c) => counts[c] || 0;

    if (!serverAvailable) {
        return (
            <div className="container py-4">
                <div className="row justify-content-center">
                    <div className="col-12 col-lg-10">
                        <div className="alert alert-danger d-flex align-items-center" role="alert">
              <span className="me-3">
                {/* הודעה קבועה ונקייה */}
                  ⚠️ Cannot display categories and words because the server is unavailable. Please try again later.
              </span>
                            <button
                                type="button"
                                className="btn btn-outline-danger btn-sm ms-auto"
                                onClick={reload}
                                title="Retry"
                            >
                                Retry
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="row g-4">
            <div className="col-lg-5">
                <CategoriesPanel
                    categories={categories}
                    onAddCategory={addCategory}
                    onDeleteCategory={deleteCategory}
                    selected={selected}
                    onSelect={setSelected}
                    countFor={countFor}
                />
            </div>

            <div className="col-lg-7">
                <WordsPanel
                    selected={selected}
                    onWordsChanged={() => {
                        bumpWordsVersion();
                        window.dispatchEvent(new Event("categories-changed"));
                    }}
                    onServerDown={markServerDown}   // ← חשוב: יהפוך מיד את המסך לבאנר
                />
            </div>
        </div>
    );
}
