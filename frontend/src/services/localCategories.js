const KEY = "categories_v1";

export function getAll() {
    try {
        const raw = localStorage.getItem(KEY);
        const arr = JSON.parse(raw) || [];
        // ייחוד + מיון
        return Array.from(new Set(arr)).sort((a, b) => a.localeCompare(b));
    } catch {
        return [];
    }
}

export function add(name) {
    const clean = String(name || "").trim();
    // רק אותיות A–Z, אורך 2–20
    if (!/^[A-Za-z]{2,20}$/.test(clean)) {
        return { ok: false, error: "Only letters (A–Z), 2–20 chars." };
    }
    const arr = getAll();
    if (arr.map(s => s.toLowerCase()).includes(clean.toLowerCase())) {
        return { ok: false, error: "Category already exists." };
    }
    arr.push(clean);
    localStorage.setItem(KEY, JSON.stringify(arr));
    return { ok: true };
}

export function remove(name) {
    const arr = getAll().filter(c => c.toLowerCase() !== String(name).toLowerCase());
    localStorage.setItem(KEY, JSON.stringify(arr));
    return { ok: true };
}

export function clear() {
    localStorage.removeItem(KEY);
}
