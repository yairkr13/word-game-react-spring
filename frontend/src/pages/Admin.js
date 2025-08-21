// frontend/src/pages/Admin.js
import React, { useEffect, useState, useCallback } from "react";
import { toastBus } from "../components/layout/ToastCenter";
import { api } from "../services/api";

import CategoriesPanel from "./admin/CategoriesPanel";
import WordsPanel from "./admin/WordsPanel";

const AZ = /^[a-z]+$/i;

export default function Admin() {
    const [categories, setCategories] = useState([]);
    const [selected, setSelected] = useState("");
    const [wordsVersion, setWordsVersion] = useState(0);
    const [counts, setCounts] = useState({});

    const refreshCategories = useCallback(async ({ resetSelection = false } = {}) => {
        try {
            const arr = await api.getCategories();
            const cats = Array.isArray(arr) ? arr : [];
            setCategories(cats);

            if (selected && !cats.includes(selected)) setSelected("");
            if (resetSelection) setSelected("");
        } catch (e) { /* toast כבר מטופל ב-request */ }
    }, [selected]);

    const refreshCounts = useCallback(async (cats) => {
        const list = cats ?? categories;
        if (!list?.length) { setCounts({}); return; }
        const pairs = await Promise.all(
            list.map(async (c) => {
                try {
                    const words = await api.getWordsByCategory(c);
                    return [c, Array.isArray(words) ? words.length : 0];
                } catch { return [c, 0]; }
            })
        );
        setCounts(Object.fromEntries(pairs));
    }, [categories]);

    useEffect(() => { (async () => { await refreshCategories(); })(); }, [refreshCategories]);
    useEffect(() => { (async () => { await refreshCounts(); })(); }, [categories, wordsVersion, refreshCounts]);

    async function handleAddCategory(nameRaw) {
        const name = (nameRaw || "").trim().toLowerCase();
        if (name.length < 2 || name.length > 20 || !AZ.test(name)) {
            toastBus.show("Category must be 2–20 letters (A–Z).", "warning");
            return { ok: false };
        }
        try {
            await api.addCategory(name);     // ← יצירה בבקאנד
            await refreshCategories({ resetSelection: false });
            setSelected(name);
            await refreshCounts();
            toastBus.show("Category created.", "success");
            window.dispatchEvent(new Event("categories-changed"));
            return { ok: true };
        } catch (e) {
            // אם קטגוריה קיימת נקבל 409
            toastBus.show("Category exists or invalid.", "warning");
            return { ok: false };
        }
    }

    async function handleDeleteCategory(cat) {
        try {
            await api.deleteCategory(cat);   // ← מוחק גם את כל המילים בשרת
            if (selected === cat) setSelected("");
            await refreshCategories({ resetSelection: true });
            await refreshCounts();
            toastBus.show("Category removed (and its words).", "success");
            window.dispatchEvent(new Event("categories-changed"));
            return { ok: true };
        } catch (e) {
            toastBus.show("Failed to remove category.", "danger");
            return { ok: false };
        }
    }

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
                    onWordsChanged={async () => {
                        setWordsVersion((v) => v + 1);
                        await refreshCategories();
                        await refreshCounts();
                        window.dispatchEvent(new Event("categories-changed"));
                    }}
                />
            </div>
        </div>
    );
}
