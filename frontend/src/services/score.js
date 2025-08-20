// שמירה והבאה של טבלת שיאים ב-LocalStorage
const KEY = "leaderboard_v1";

export function getLeaderboard() {
    try {
        const raw = localStorage.getItem(KEY);
        const list = raw ? JSON.parse(raw) : [];
        // מיון: ניקוד יורד, אחר כך זמן קצר יותר עדיף
        return list.sort((a, b) => b.score - a.score || a.seconds - b.seconds);
    } catch {
        return [];
    }
}

export function addScore(entry) {
    // entry = { nickname, score, seconds, attempts, category, word, date }
    const list = getLeaderboard();
    list.push({ ...entry, date: entry.date || new Date().toISOString() });
    localStorage.setItem(KEY, JSON.stringify(list));
}

export function clearLeaderboard() {
    localStorage.removeItem(KEY);
}
