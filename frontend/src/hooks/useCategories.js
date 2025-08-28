// src/hooks/useCategories.js
import { useState, useCallback, useEffect } from "react";
import { api } from "../services/api";

const AZ = /^[a-z]+$/i;

/** Helper: detect if server is unreachable or returned 5xx. */
function isServerDown(err) {
    return !err?.status || (typeof err.status === "number" && err.status >= 500);
}

/**
 * useCategories
 * React hook to manage categories and their word counts.
 * Provides:
 * - Category list + selection
 * - Word counts per category
 * - API actions: add/delete category
 * - Error handling for server downtime
 */
export function useCategories() {
    const [categories, setCategories] = useState([]);     // e.g., ["animals", "fruits"]
    const [selected, setSelected] = useState("");         // currently selected category
    const [counts, setCounts] = useState({});             // { animals: 3, fruits: 0, ... }

    // Server / error state
    const [serverAvailable, setServerAvailable] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);

    // Internal trigger to re-fetch when words change
    const [wordsVersion, setWordsVersion] = useState(0);

    const SERVER_DOWN_MSG =
        "⚠️ Cannot display categories and words because the server is unavailable. Please try again later.";

    /**
     * Refresh categories and their word counts from the backend.
     * - Loads category list
     * - Loads counts (fails gracefully if endpoint unavailable)
     * - Updates selection if current category was deleted
     */
    const refreshCategoriesAndCounts = useCallback(async () => {
        try {
            setErrorMsg(null);

            const arr = await api.getCategories();
            const cats = Array.isArray(arr) ? arr : [];
            setCategories(cats);

            // Try fetching counts; if fails, use empty object
            const map = (await api.getWordCounts().catch(() => ({}))) || {};
            const fullMap = Object.fromEntries(
                cats.map((c) => [c, Number(map[c] || 0)])
            );
            setCounts(fullMap);

            if (selected && !cats.includes(selected)) setSelected("");

            setServerAvailable(true);
            setErrorMsg(null);
        } catch {
            setServerAvailable(false);
            setErrorMsg(SERVER_DOWN_MSG);
            setCategories([]);
            setCounts({});
            setSelected("");
        }
    }, [selected]);

    // Initial load
    useEffect(() => {
        void refreshCategoriesAndCounts();
    }, [refreshCategoriesAndCounts]);

    // Reload when wordsVersion changes
    useEffect(() => {
        (async () => {
            await refreshCategoriesAndCounts();
        })();
    }, [wordsVersion, refreshCategoriesAndCounts]);

    /**
     * Add a new category by name.
     * Performs validation and updates state after success.
     */
    async function addCategory(nameRaw) {
        const name = (nameRaw || "").trim().toLowerCase();

        if (name.length < 2 || name.length > 20 || !AZ.test(name)) {
            return { ok: false, error: "Category name must be 2-20 letters (A-Z)." };
        }

        try {
            await api.addCategory(name);
            await refreshCategoriesAndCounts();
            setSelected(name);
            window.dispatchEvent(new Event("categories-changed"));
            return { ok: true };
        } catch (e) {
            if (isServerDown(e)) {
                setServerAvailable(false);
                setErrorMsg(SERVER_DOWN_MSG);
            }
            return { ok: false, error: e?.friendly || "Failed to create category." };
        }
    }

    /**
     * Delete an existing category.
     * Clears selection if the deleted category was active.
     */
    async function deleteCategory(cat) {
        try {
            await api.deleteCategory(cat);
            if (selected === cat) setSelected("");
            await refreshCategoriesAndCounts();
            window.dispatchEvent(new Event("categories-changed"));
            return { ok: true };
        } catch (e) {
            if (isServerDown(e)) {
                setServerAvailable(false);
                setErrorMsg(SERVER_DOWN_MSG);
            }
            return { ok: false, error: e?.friendly || "Failed to remove category." };
        }
    }

    /** Mark server as down immediately (child panels can use this). */
    const markServerDown = useCallback(() => {
        setServerAvailable(false);
        setErrorMsg(SERVER_DOWN_MSG);
    }, []);

    return {
        categories,
        selected,
        setSelected,
        counts,
        addCategory,
        deleteCategory,
        bumpWordsVersion: () => setWordsVersion((v) => v + 1),

        serverAvailable,
        errorMsg,
        reload: refreshCategoriesAndCounts,
        markServerDown,
    };
}
