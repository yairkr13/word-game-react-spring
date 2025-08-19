// src/services/localCategories.js
const KEY = "adminCategories";

function read() {
    try {
        const t = localStorage.getItem(KEY);
        const arr = t ? JSON.parse(t) : [];
        return Array.isArray(arr) ? arr : [];
    } catch {
        return [];
    }
}

function write(arr) {
    localStorage.setItem(KEY, JSON.stringify(arr));
}

const AZ = /^[a-z]+$/i;

export function getAll() {
    return read();
}

export function add(name) {
    const n = String(name || "").trim().toLowerCase();
    if (!n || !AZ.test(n) || n.length < 2 || n.length > 20) {
        return { ok: false, error: "Category must be 2–20 letters (A–Z)." };
    }
    const all = read();
    if (all.includes(n)) return { ok: false, error: "Category already exists." };
    all.push(n);
    write(all);
    return { ok: true };
}

export function remove(name) {
    const n = String(name || "").trim().toLowerCase();
    const all = read().filter((c) => c !== n);
    write(all);
    return { ok: true };
}
