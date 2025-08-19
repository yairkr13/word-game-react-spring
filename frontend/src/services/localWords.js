// src/services/localWords.js
// נשמור הכל תחת adminWords כ-Array של אובייקטים:
// { category: "animals", word: "tiger", hint: "big cat" }
const KEY = "adminWords";
const AZ = /^[a-z]+$/i;

function readAll() {
    try {
        const t = localStorage.getItem(KEY);
        const arr = t ? JSON.parse(t) : [];
        return Array.isArray(arr) ? arr : [];
    } catch {
        return [];
    }
}

function writeAll(arr) {
    localStorage.setItem(KEY, JSON.stringify(arr));
}

function normCategory(c) {
    return String(c || "").trim().toLowerCase();
}

function normWord(w) {
    return String(w || "").trim().toLowerCase();
}

export function listWords(category) {
    const cat = normCategory(category);
    const all = readAll();
    return all
        .filter((e) => e && normCategory(e.category) === cat)
        .map((e) => ({ word: normWord(e.word), hint: String(e.hint || "").trim() }));
}

export function addWord(category, word, hint) {
    const cat = normCategory(category);
    const w = normWord(word);
    const h = String(hint || "").trim();

    if (!cat || !AZ.test(cat) || cat.length < 2 || cat.length > 20) {
        return { ok: false, error: "Invalid category (A–Z, 2–20)." };
    }
    if (!w || !AZ.test(w) || w.length < 2 || w.length > 20) {
        return { ok: false, error: "Invalid word (A–Z, 2–20)." };
    }
    if (!h) {
        return { ok: false, error: "Hint is required." };
    }

    const all = readAll();
    const exists = all.some((e) => normCategory(e.category) === cat && normWord(e.word) === w);
    if (exists) return { ok: false, error: "Word already exists in this category." };

    all.push({ category: cat, word: w, hint: h });
    writeAll(all);
    return { ok: true };
}

export function removeWord(category, word) {
    const cat = normCategory(category);
    const w = normWord(word);
    const all = readAll().filter((e) => !(normCategory(e.category) === cat && normWord(e.word) === w));
    writeAll(all);
    return { ok: true };
}

export function removeCategory(category) {
    const cat = normCategory(category);
    const all = readAll().filter((e) => normCategory(e.category) !== cat);
    writeAll(all);
    return { ok: true };
}

export function pickRandomByCategory(category) {
    const cat = normCategory(category);
    const pool = listWords(cat);
    if (!pool.length) return null;
    const idx = Math.floor(Math.random() * pool.length);
    const chosen = pool[idx];
    return { category: cat, word: chosen.word, hint: chosen.hint };
}
