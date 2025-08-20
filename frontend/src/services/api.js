import { toastBus } from "../components/layout/ToastCenter";

const BASE = "/api"; // proxy ל-8080 כבר מוגדר ב-package.json

async function request(path, opts = {}) {
    try {
        const res = await fetch(BASE + path, {
            headers: { "Content-Type": "application/json" },
            ...opts
        });

        if (!res.ok) {
            const text = await res.text();
            throw new Error(text || `HTTP ${res.status}`);
        }

        if (res.status === 204) return null; // תשובה ריקה
        return await res.json();
    } catch (err) {
        toastBus.show("Server error: " + err.message, "danger");
        throw err;
    }
}

export const api = {
    getCategories: () => request("/words/categories"),
    // נוסיף כאן עוד פונקציות בהמשך: drawWord, submitGuess, submitScore, CRUD למילים...
};
