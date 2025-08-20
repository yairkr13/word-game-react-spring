// עובד מול ה-API של Spring Boot
const base = "/api/words";

export async function list(category) {
    const res = await fetch(`${base}?category=${encodeURIComponent(category)}`);
    if (!res.ok) {
        // 404 = קטגוריה לא קיימת / ריקה
        return [];
    }
    return await res.json(); // [{word, hint}]
}

export async function add(category, word, hint) {
    const res = await fetch(base, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, word, hint }),
    });
    return { ok: res.status === 201, status: res.status, error: !res.ok && (await safeJson(res))?.error };
}

export async function remove(category, word) {
    const res = await fetch(`${base}/${encodeURIComponent(category)}/${encodeURIComponent(word)}`, {
        method: "DELETE",
    });
    return { ok: res.status === 204, status: res.status };
}

export async function random(category) {
    const res = await fetch(`${base}/random?category=${encodeURIComponent(category)}`);
    if (!res.ok) return null; // 404 -> אין מילים
    return await res.json(); // {word, hint}
}

async function safeJson(res) {
    try { return await res.json(); } catch { return null; }
}
