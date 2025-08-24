// src/hooks/useCategories.js
import { useState, useCallback, useEffect } from "react";
import { api } from "../services/api";

const AZ = /^[a-z]+$/i;

/** Detect "server is down": no response OR HTTP 5xx */
function isServerDown(err) {
    return !err?.status || (typeof err.status === "number" && err.status >= 500);
}

export function useCategories() {
    const [categories, setCategories] = useState([]);   // ["animals", ...]
    const [selected, setSelected] = useState("");       // current selected category
    const [counts, setCounts] = useState({});           // { animals: 3, fruits: 0, ... }

    // server/error state so pages can decide what to render
    const [serverAvailable, setServerAvailable] = useState(true);
    const [errorMsg, setErrorMsg] = useState(null);

    // internal: bump to force reload after words add/remove
    const [wordsVersion, setWordsVersion] = useState(0);

    const SERVER_DOWN_MSG =
        "⚠️ Cannot display categories and words because the server is unavailable. Please try again later.";

    /** Load categories and word-counts. */
    const refreshCategoriesAndCounts = useCallback(async () => {
        try {
            setErrorMsg(null);

            const arr = await api.getCategories(); // throws with .friendly/.status if server down
            const cats = Array.isArray(arr) ? arr : [];
            setCategories(cats);

            // counts map from server; be resilient when endpoint fails
            const map = (await api.getWordCounts().catch(() => ({}))) || {};
            const fullMap = Object.fromEntries(cats.map((c) => [c, Number(map[c] || 0)]));
            setCounts(fullMap);

            if (selected && !cats.includes(selected)) setSelected("");

            setServerAvailable(true);
            setErrorMsg(null);
        } catch (e) {
            setServerAvailable(false);
            setErrorMsg(SERVER_DOWN_MSG);
            setCategories([]);
            setCounts({});
            setSelected("");
        }
    }, [selected]);

    useEffect(() => {
        refreshCategoriesAndCounts();
    }, [refreshCategoriesAndCounts]);

    // Any time words change, refresh counts/categories
    useEffect(() => {
        (async () => {
            await refreshCategoriesAndCounts();
        })();
    }, [wordsVersion, refreshCategoriesAndCounts]);

    /** Add a new category; returns { ok, error? } (no toasts here). */
    async function addCategory(nameRaw) {
        const name = (nameRaw || "").trim().toLowerCase();

        if (name.length < 2 || name.length > 20 || !AZ.test(name)) {
            return { ok: false, error: "Category name must be 2–20 letters (A–Z)." };
        }

        try {
            await api.addCategory(name);
            await refreshCategoriesAndCounts();
            setSelected(name);
            // optional: notify others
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

    /** Delete a category; returns { ok, error? } (no toasts here). */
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

    /** Allow children (e.g., WordsPanel) to flip the page into the server-down banner immediately. */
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

        // allow pages to render a clean “server down” state
        serverAvailable,
        errorMsg,
        reload: refreshCategoriesAndCounts,
        markServerDown, // for child panels to call on failure
    };
}
