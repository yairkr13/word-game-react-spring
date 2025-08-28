// services/api.js — API client wrapper for backend calls

const BASE = "/api";

/* ----------------------------- helpers ----------------------------- */

/**
 * Safely parse JSON from a string.
 * @param {string} text
 * @returns {any|null} Parsed JSON or null if parsing fails
 */
function tryParseJson(text) {
    if (!text || typeof text !== "string") return null;
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}

/**
 * Map low-level/network/HTTP errors to a friendly user-facing message.
 *
 * @param {Error} err - Original error object
 * @param {Response|null} res - Optional fetch Response object
 * @returns {string} Friendly error message
 */
function toFriendly(err, res) {
    const msg = String(err?.message || "");
    const status = res?.status;

    if (
        msg.includes("Failed to fetch") ||
        msg.includes("ECONNREFUSED") ||
        msg.toLowerCase().includes("network") ||
        msg.toLowerCase().includes("proxy")
    ) {
        return "The server is unavailable right now. Please make sure it’s running and try again.";
    }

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
 * Unified fetch wrapper (no auto-toasts).
 * - Adds JSON headers
 * - Parses JSON when possible
 * - Throws on !ok with an Error that includes `.friendly` and `.status`
 *
 * @param {string} path - API endpoint (without base prefix)
 * @param {RequestInit} [opts] - Fetch options (method, headers, body, etc.)
 * @returns {Promise<any|null>} Parsed JSON response or null
 * @throws {Error & { friendly?: string, status?: number }} When network/HTTP error occurs
 */
async function request(path, opts = {}) {
    const res = await fetch(BASE + path, {
        headers: { "Content-Type": "application/json" },
        ...opts,
    }).catch((orig) => {
        const err = new Error((orig && orig.message) || "Network error");
        if (orig && typeof orig === "object") {
            if (orig.response) err.response = orig.response;
            if (orig.status) err.status = orig.status;
        }
        err.friendly = toFriendly(orig, (orig && orig.response) || null);
        throw err;
    });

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
    return text ? tryParseJson(text) ?? null : null;
}

/* ------------------------------ API -------------------------------- */

export const api = {
    /** @param {RequestInit} [opts] */
    getCategories: (opts) => request("/categories", opts),

    /**
     * @param {string} name
     * @param {RequestInit} [opts]
     */
    addCategory: (name, opts) =>
        request("/categories", {
            method: "POST",
            body: JSON.stringify({ name }),
            ...opts,
        }),

    /**
     * @param {string} name
     * @param {RequestInit} [opts]
     */
    deleteCategory: (name, opts) =>
        request(`/categories/${encodeURIComponent(name)}`, {
            method: "DELETE",
            ...opts,
        }),

    /**
     * @param {string} category
     * @param {RequestInit} [opts]
     * @returns {Promise<any[]>}
     */
    getWordsByCategory: (category, opts) =>
        request(`/words?category=${encodeURIComponent(category)}`, opts).then((arr) =>
            Array.isArray(arr) ? arr : []
        ),

    /**
     * @param {string} category
     * @param {RequestInit} [opts]
     */
    getRandomWord: (category, opts) =>
        request(`/words/random?category=${encodeURIComponent(category)}`, opts),

    /**
     * @param {string} category
     * @param {string} word
     * @param {string} hint
     * @param {RequestInit} [opts]
     */
    addWord: (category, word, hint, opts) =>
        request("/words", {
            method: "POST",
            body: JSON.stringify({ category, word, hint }),
            ...opts,
        }),

    /**
     * @param {string} category
     * @param {string} word
     * @param {RequestInit} [opts]
     */
    deleteWord: (category, word, opts) =>
        request(
            `/words/${encodeURIComponent(category)}/${encodeURIComponent(word)}`,
            { method: "DELETE", ...opts }
        ),

    /** @param {RequestInit} [opts] */
    getWordCounts: (opts) => request("/words/counts", opts),

    /**
     * @param {string} nickname
     * @param {number} score
     * @param {RequestInit} [opts]
     */
    submitScore: (nickname, score, opts) => {
        const raw = Number(score) || 0;
        return request("/scores", {
            method: "POST",
            body: JSON.stringify({ nickname, score: raw }),
            ...opts,
        });
    },

    /**
     * @param {number} [limit=10]
     * @param {RequestInit} [opts]
     */
    getTopScores: (limit = 10, opts) => request(`/scores?limit=${limit}`, opts),

    /** @param {RequestInit} [opts] */
    clearScores: (opts) => request("/scores", { method: "DELETE", ...opts }),
};

// Export for one-off advanced calls
export { request };
