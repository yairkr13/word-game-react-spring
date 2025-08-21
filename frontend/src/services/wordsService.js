const base = "/api/words";

export async function list(category) {
    const res = await fetch(`${base}?category=${encodeURIComponent(category)}`);
    if (res.status === 404) return [];           // אין מילים בקטגוריה
    if (!res.ok) throw new Error(`list failed: ${res.status}`);
    return await res.json();                     // [{word, hint}]
}

export async function random(category) {
    const res = await fetch(`${base}/random?category=${encodeURIComponent(category)}`);
    if (res.status === 404) return null;         // NO_WORDS_IN_CATEGORY
    if (!res.ok) throw new Error(`random failed: ${res.status}`);
    return await res.json();                     // {category, word, hint}
}

export async function add(category, word, hint) {
    const res = await fetch(base, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, word, hint }),
    });
    if (res.status === 201) return { ok: true };
    if (res.status === 409) return { ok: false, error: "DUPLICATE_OR_INVALID" };
    return { ok: false, error: `HTTP_${res.status}` };
}

export async function remove(category, word) {
    const res = await fetch(`${base}/${encodeURIComponent(category)}/${encodeURIComponent(word)}`, {
        method: "DELETE",
    });
    if (res.status === 204) return { ok: true };
    if (res.status === 404) return { ok: false, error: "WORD_NOT_FOUND" };
    return { ok: false, error: `HTTP_${res.status}` };
}
