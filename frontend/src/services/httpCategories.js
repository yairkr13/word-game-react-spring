export async function getAll() {
    const res = await fetch("/api/categories");
    if (!res.ok) throw new Error("Failed to load categories");
    return res.json(); // ["animals","names",...]
}

export async function add(name) {
    const res = await fetch("/api/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
    });
    if (res.status === 201) return { ok: true };
    const msg = await res.json().catch(() => ({}));
    return { ok: false, error: msg.error || "Failed to add category" };
}

export async function remove(name) {
    const res = await fetch(`/api/categories/${encodeURIComponent(name)}`, {
        method: "DELETE",
    });
    if (res.status === 204) return { ok: true };
    const msg = await res.json().catch(() => ({}));
    return { ok: false, error: msg.error || "Failed to delete category" };
}
