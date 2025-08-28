// services/api.js  — opt-in toasts (no auto-toast here)

const BASE = "/api";

/* ----------------------------- helpers ----------------------------- */

/** Safely parse JSON from a string. Returns null on failure/empty. */
function tryParseJson(text) {
    if (!text || typeof text !== "string") return null;
    try { return JSON.parse(text); } catch { return null; }
}

/** Map low-level/network/HTTP errors to a friendly, user-facing message. */
function toFriendly(err, res) {
    const msg = String(err?.message || "");
    const status = res?.status;

    // רשת/פרוקסי/שרת למטה
    if (
        msg.includes("Failed to fetch") ||
        msg.includes("ECONNREFUSED") ||
        msg.toLowerCase().includes("network") ||
        msg.toLowerCase().includes("proxy")
    ) {
        return "The server is unavailable right now. Please make sure it’s running and try again.";
    }

// בתוך toFriendly(...)
    if (typeof status === "number") {
        if (status === 400) {
            if (err.message === "HINT_REQUIRED") return "Hint is required.";
            return "Your request seems invalid. Please check your input.";
        }
        if (status === 404) return "No data was found for your request.";
        if (status === 409) return "This item already exists.";
        if (status >= 500) return "A server error occurred. Please try again later.";
    }
    return "Something went wrong. Please try again.";
}
/* ------------------------------ core ------------------------------- */

/**
 * Unified fetch wrapper (no auto-toasts):
 * - Adds JSON headers
 * - Parses JSON when possible
 * - Throws on !ok with an Error that includes `.friendly` and `.status`
 */
async function request(path, opts = {}) {
    // מנסים לבצע fetch, ואם יש שגיאת רשת—ממירים לשגיאה "עשירה" וזורקים מופע חדש
    const res = await fetch(BASE + path, {
        headers: { "Content-Type": "application/json" },
        ...opts,
    }).catch((orig) => {
        const err = new Error((orig && orig.message) || "Network error");
        // שדות עזר אם קיימים
        if (orig && typeof orig === "object") {
            if (orig.response) err.response = orig.response;
            if (orig.status) err.status = orig.status;
        }
        err.friendly = toFriendly(orig, (orig && orig.response) || null);
        throw err; // ← זורקים מופע חדש, לא את השגיאה שנתפסה
    });

    // סטטוס לא תקין → נבנה שגיאה עשירה ונזרוק
    if (!res.ok) {
        const raw = await res.text().catch(() => "");
        const parsed = tryParseJson(raw);
        const err = new Error((parsed && parsed.error) || `HTTP ${res.status}`);
        err.response = res;
        err.status = res.status;
        err.friendly = toFriendly(err, res);
        throw err;
    }

    if (res.status === 204) return null;

    const ct = (res.headers.get("content-type") || "").toLowerCase();
    if (!ct.includes("application/json")) return null;

    const text = await res.text().catch(() => "");
    return text ? (tryParseJson(text) ?? null) : null;
}

/* ------------------------------ API -------------------------------- */

export const api = {
    /* Categories */
    getCategories: (opts) => request("/categories", opts),

    addCategory: (name, opts) =>
        request("/categories", {
            method: "POST",
            body: JSON.stringify({ name }),
            ...opts,
        }),

    deleteCategory: (name, opts) =>
        request(`/categories/${encodeURIComponent(name)}`, {
            method: "DELETE",
            ...opts,
        }),

    /* Words */
    getWordsByCategory: (category, opts) =>
        request(`/words?category=${encodeURIComponent(category)}`, opts).then((arr) =>
            Array.isArray(arr) ? arr : []
        ),

    getRandomWord: (category, opts) =>
        request(`/words/random?category=${encodeURIComponent(category)}`, opts),

    addWord: (category, word, hint, opts) =>
        request("/words", {
            method: "POST",
            body: JSON.stringify({ category, word, hint }),
            ...opts,
        }),

    deleteWord: (category, word, opts) =>
        request(
            `/words/${encodeURIComponent(category)}/${encodeURIComponent(word)}`,
            { method: "DELETE", ...opts }
        ),

    getWordCounts: (opts) => request("/words/counts", opts),

    /* Scores */
    submitScore: (nickname, score, opts) => {
        const raw = Number(score) || 0;
        return request("/scores", {
            method: "POST",
            body: JSON.stringify({ nickname, score: raw }),
            ...opts,
        });
    },

    getTopScores: (limit = 10, opts) => request(`/scores?limit=${limit}`, opts),

    clearScores: (opts) => request("/scores", { method: "DELETE", ...opts }),
};

// (optional) export request for advanced/one-off calls
export { request };
