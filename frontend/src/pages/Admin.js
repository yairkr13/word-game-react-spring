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
    } = useCategories();

    const countFor = (c) => counts[c] || 0;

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
                />
            </div>
        </div>
    );
}
