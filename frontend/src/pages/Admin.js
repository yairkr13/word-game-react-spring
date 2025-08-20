// frontend/src/pages/Admin.js
import React, { useEffect, useState, useCallback } from "react";
import { toastBus } from "../components/layout/ToastCenter";

import * as categoriesSvc from "../services/categoriesService";
import * as wordsSvc from "../services/wordsService";

import CategoriesPanel from "./admin/CategoriesPanel";
import WordsPanel from "./admin/WordsPanel";

const AZ = /^[a-z]+$/i;

export default function Admin() {
    const [categories, setCategories] = useState([]);
    const [selected, setSelected] = useState("");
    const [wordsVersion, setWordsVersion] = useState(0); // טריגר לרענון ספירות
    const [counts, setCounts] = useState({});            // { animals: 3, ... }

    const refreshCategories = useCallback(async ({ resetSelection = false } = {}) => {
        const data = await categoriesSvc.getAll();                 // <- await (HTTP או local)
        const arr = Array.isArray(data) ? data : [];
        setCategories(arr);

        if (resetSelection || (selected && !arr.includes(selected))) {
            setSelected("");
        }
    }, [selected]);

    const refreshCounts = useCallback(async (cats) => {
        const list = cats ?? categories;
        if (!list?.length) {
            setCounts({});
            return;
        }
        const pairs = await Promise.all(
            list.map(async (c) => {
                try {
                    const w = await wordsSvc.list(c);                    // <- await (HTTP או local)
                    return [c, Array.isArray(w) ? w.length : 0];
                } catch {
                    return [c, 0];
                }
            })
        );
        setCounts(Object.fromEntries(pairs));
    }, [categories]);

    useEffect(() => {
        // טעינת קטגוריות ראשונית
        (async () => {
            await refreshCategories({ resetSelection: true });
        })();
    }, [refreshCategories]);

    useEffect(() => {
        // כל פעם שהרשימה השתנתה או שמילים השתנו -> לחשב ספירות
        (async () => {
            await refreshCounts();
        })();
    }, [categories, wordsVersion, refreshCounts]);

    async function handleAddCategory(nameRaw) {
        const name = (nameRaw || "").trim().toLowerCase();
        if (name.length < 2 || name.length > 20 || !AZ.test(name)) {
            toastBus.show("Category must be 2–20 letters (A–Z).", "warning");
            return { ok: false };
        }

        const { ok, error } = await categoriesSvc.add(name);       // <- await
        if (!ok) {
            toastBus.show(error || "Failed to add category.", "warning");
            return { ok: false };
        }

        await refreshCategories({ resetSelection: true });
        await refreshCounts();
        toastBus.show("Category added.", "success");
        window.dispatchEvent(new Event("categories-changed"));
        return { ok: true };
    }

    async function handleDeleteCategory(cat) {
        await wordsSvc.removeByCategory(cat);                      // <- await (ב-HTTP זו no-op)
        await categoriesSvc.remove(cat);                           // <- await

        if (selected === cat) setSelected("");
        await refreshCategories({ resetSelection: true });
        await refreshCounts();
        toastBus.show("Category removed (and its words).", "success");
        window.dispatchEvent(new Event("categories-changed"));
        return { ok: true };
    }

    // נסמך על ה-counts מה-state ולא על קריאה בזמן render
    const countFor = useCallback((c) => counts[c] || 0, [counts]);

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
                        window.dispatchEvent(new Event("categories-changed"));
                    }}
                />
            </div>
        </div>
    );
}
