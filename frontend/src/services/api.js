// services/api.js
import { toastBus } from "../components/layout/ToastCenter";

const BASE = "/api"; // proxy ל-8080 כבר מוגדר ב-package.json

async function request(path, opts = {}) {
    try {
        const res = await fetch(BASE + path, {
            headers: { "Content-Type": "application/json" },
            ...opts,
        });

        if (!res.ok) {
            const text = await res.text();
            throw new Error(text || `HTTP ${res.status}`);
        }

        // אין תוכן
        if (res.status === 204) return null;

        const ct = (res.headers.get("content-type") || "").toLowerCase();
        if (!ct.includes("application/json")) return null;

        const text = await res.text();
        if (!text) return null;

        return JSON.parse(text);
    } catch (err) {
        toastBus.show("Server error: " + err.message, "danger");
        throw err;
    }
}

export const api = {
    // --- קטגוריות ---
    getCategories: () => request("/categories"),
    addCategory: (name) =>
        request("/categories", {
            method: "POST",
            body: JSON.stringify({ name }),
        }),
    deleteCategory: (name) =>
        request(`/categories/${encodeURIComponent(name)}`, {
            method: "DELETE",
        }),

    // --- מילים ---
    // שימו לב: 404 => [] (אין מילים בקטגוריה), בלי טוסט שגיאה
    getWordsByCategory: async (category) => {
        const url = `${BASE}/words?category=${encodeURIComponent(category)}`;
        const res = await fetch(url, { headers: { "Content-Type": "application/json" } });

        if (res.status === 404) return []; // קטגוריה קיימת אך ללא מילים
        if (!res.ok) {
            const text = await res.text();
            // מציגים טוסט רק כאן כי זו שגיאה אמיתית (לא 404)
            toastBus.show("Server error: " + (text || `HTTP ${res.status}`), "danger");
            throw new Error(text || `HTTP ${res.status}`);
        }

        const ct = (res.headers.get("content-type") || "").toLowerCase();
        if (!ct.includes("application/json")) return [];
        const text = await res.text();
        return text ? JSON.parse(text) : [];
    },

    getRandomWord: (category) =>
        request(`/words/random?category=${encodeURIComponent(category)}`),

    addWord: (category, word, hint) =>
        request("/words", {
            method: "POST",
            body: JSON.stringify({ category, word, hint }),
        }),

    deleteWord: (category, word) =>
        request(
            `/words/${encodeURIComponent(category)}/${encodeURIComponent(word)}`,
            { method: "DELETE" }
        ),

    // --- ציונים ---
    submitScore: (nickname, score) =>
        request("/scores", {
            method: "POST",
            body: JSON.stringify({ nickname, score }),
        }),

    getTopScores: (limit = 10) => request(`/scores?limit=${limit}`),

    // איפוס טבלת ניקוד
    clearScores: () => request("/scores", { method: "DELETE" }),
};
