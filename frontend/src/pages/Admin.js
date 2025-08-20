import React, { useEffect, useState } from "react";
import { toastBus } from "../components/layout/ToastCenter";

import * as categoriesSvc from "../services/categoriesService";
import * as wordsSvc from "../services/wordsService";

import CategoriesPanel from "./admin/CategoriesPanel";
import WordsPanel from "./admin/WordsPanel";

const AZ = /^[a-z]+$/i;

export default function Admin() {
    const [categories, setCategories] = useState([]);
    const [selected, setSelected] = useState("");
    const [wordsVersion, setWordsVersion] = useState(0);

    function refreshCategories({ resetSelection = false } = {}) {
        const data = categoriesSvc.getAll();
        setCategories(Array.isArray(data) ? data : []);
        if (resetSelection) {
            setSelected("");
        } else if (selected && !data.includes(selected)) {
            setSelected("");
        }
    }

    useEffect(() => {
        refreshCategories({ resetSelection: true });
    }, []);

    async function handleAddCategory(nameRaw) {
        const name = (nameRaw || "").trim().toLowerCase();
        if (name.length < 2 || name.length > 20 || !AZ.test(name)) {
            toastBus.show("Category must be 2–20 letters (A–Z).", "warning");
            return { ok: false };
        }
        const { ok, error } = categoriesSvc.add(name);
        if (!ok) {
            toastBus.show(error || "Failed to add category.", "warning");
            return { ok: false };
        }
        refreshCategories({ resetSelection: true });
        toastBus.show("Category added.", "success");

        // עדכן את שאר האפליקציה
        window.dispatchEvent(new Event("categories-changed"));

        return { ok: true };
    }

    async function handleDeleteCategory(cat) {
        wordsSvc.removeByCategory(cat);
        categoriesSvc.remove(cat);

        if (selected === cat) setSelected("");
        refreshCategories({ resetSelection: true });
        toastBus.show("Category removed (and its words).", "success");

        // עדכן את שאר האפליקציה
        window.dispatchEvent(new Event("categories-changed"));

        return { ok: true };
    }

    const countFor = (c) => {
        void wordsVersion;
        try { return wordsSvc.list(c)?.length || 0; } catch { return 0; }
    };

    return (
        <div className="row g-4">
            <div className="col-lg-5">
                <CategoriesPanel
                    categories={categories}
                    onAddCategory={handleAddCategory}
                    onDeleteCategory={handleDeleteCategory}
                    selected={selected}
                    onSelect={setSelected}
                    countFor={countFor}
                />
            </div>

            <div className="col-lg-7">
                <WordsPanel
                    selected={selected}
                    onWordsChanged={() => {
                        setWordsVersion((v) => v + 1);
                        // כשמוסיפים/מוחקים מילה – נעדכן גם את Home (ספירות)
                        window.dispatchEvent(new Event("categories-changed"));
                    }}
                />
            </div>
        </div>
    );
}
