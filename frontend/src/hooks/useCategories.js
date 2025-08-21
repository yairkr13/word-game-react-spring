// src/hooks/useCategories.js
import { useState, useCallback, useEffect } from "react";
import { toastBus } from "../components/layout/ToastCenter";
import { api } from "../services/api";

const AZ = /^[a-z]+$/i;

export function useCategories() {
    const [categories, setCategories] = useState([]);
    const [selected, setSelected] = useState("");
    const [counts, setCounts] = useState({});   // { animals: 3, fruits: 0, ... }
    const [wordsVersion, setWordsVersion] = useState(0);

    // טען קטגוריות + מפה של ספירות בקריאה אחת
    const refreshCategoriesAndCounts = useCallback(async () => {
        try {
            const arr = await api.getCategories();
            const cats = Array.isArray(arr) ? arr : [];
            setCategories(cats);

            // מפת ספירות מרוכזת מהשרת
            const map = (await api.getWordCounts()) || {};
            const fullMap = Object.fromEntries(cats.map((c) => [c, Number(map[c] || 0)]));
            setCounts(fullMap);

            if (selected && !cats.includes(selected)) setSelected("");
        } catch {
            /* toast מוצג ב-request() */
        }
    }, [selected]);

    useEffect(() => { refreshCategoriesAndCounts(); }, [refreshCategoriesAndCounts]);

    // בכל שינוי מילים (הוספה/מחיקה) נבקש מהמפה להתעדכן
    useEffect(() => { (async () => { await refreshCategoriesAndCounts(); })(); }, [wordsVersion, refreshCategoriesAndCounts]);

    async function addCategory(nameRaw) {
        const name = (nameRaw || "").trim().toLowerCase();
        if (name.length < 2 || name.length > 20 || !AZ.test(name)) {
            toastBus.show("Category must be 2–20 letters (A–Z).", "warning");
            return { ok: false };
        }
        try {
            await api.addCategory(name);
            await refreshCategoriesAndCounts();
            setSelected(name);
            toastBus.show("Category created.", "success");
            window.dispatchEvent(new Event("categories-changed"));
            return { ok: true };
        } catch {
            toastBus.show("Category exists or invalid.", "warning");
            return { ok: false };
        }
    }

    async function deleteCategory(cat) {
        try {
            await api.deleteCategory(cat);
            if (selected === cat) setSelected("");
            await refreshCategoriesAndCounts();
            toastBus.show("Category removed (and its words).", "success");
            window.dispatchEvent(new Event("categories-changed"));
            return { ok: true };
        } catch {
            toastBus.show("Failed to remove category.", "danger");
            return { ok: false };
        }
    }

    return {
        categories,
        selected,
        setSelected,
        counts,
        addCategory,
        deleteCategory,
        bumpWordsVersion: () => setWordsVersion((v) => v + 1),
    };
}
