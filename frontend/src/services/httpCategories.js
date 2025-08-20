const base = "/api/categories";

export async function getAll() {
    const res = await fetch(base);
    return res.ok ? await res.json() : [];
}

export async function add(name) {
    const res = await fetch(base, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
    });
    return { ok: res.status === 201, status: res.status, error: !res.ok && (await safeJson(res))?.error };
}

export async function remove(name) {
    const res = await fetch(`${base}/${encodeURIComponent(name)}`, { method: "DELETE" });
    return { ok: res.status === 204, status: res.status };
}

async function safeJson(res) {
    try { return await res.json(); } catch { return null; }
}
