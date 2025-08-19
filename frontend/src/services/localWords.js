const KEY = "words_by_category_v1";

/** טוען את כל המילון { category: [words...] } */
function loadAll() {
    try {
        const raw = localStorage.getItem(KEY);
        const obj = JSON.parse(raw);
        if (obj && typeof obj === "object") return obj;
        return {};
    } catch {
        return {};
    }
}

/** שומר את המילון כולו */
function saveAll(obj) {
    localStorage.setItem(KEY, JSON.stringify(obj));
}

/** מחזיר את כל המילים בקטגוריה (ממוינות) */
export function listWords(category) {
    const all = loadAll();
    const arr = all[category] || [];
    return Array.from(new Set(arr))
        .map(w => String(w))
        .sort((a, b) => a.localeCompare(b));
}

/** מוסיף מילה לקטגוריה עם ולידציה בסיסית */
export function addWord(category, word) {
    const cat = String(category || "").trim();
    const w = String(word || "").trim();

    // רק אותיות A–Z, אורך 2–20 (כמו בדרישות)
    if (!/^[A-Za-z]{2,20}$/.test(w)) {
        return { ok: false, error: "Only letters (A–Z), 2–20 chars." };
    }
    const all = loadAll();
    const list = (all[cat] || []).map(x => String(x));

    // מניעת כפילות (case-insensitive)
    const lower = w.toLowerCase();
    if (list.map(x => x.toLowerCase()).includes(lower)) {
        return { ok: false, error: "Word already exists in this category." };
    }

    list.push(w);
    all[cat] = list;
    saveAll(all);
    return { ok: true };
}

/** מוחק מילה מקטגוריה */
export function removeWord(category, word) {
    const cat = String(category || "").trim();
    const w = String(word || "").trim().toLowerCase();
    const all = loadAll();
    const list = (all[cat] || []).filter(x => String(x).toLowerCase() !== w);
    all[cat] = list;
    saveAll(all);
    return { ok: true };
}

/** מוחק את כל המילים בקטגוריה (לא חובה לשימוש כעת) */
export function clearCategory(category) {
    const all = loadAll();
    delete all[category];
    saveAll(all);
}
