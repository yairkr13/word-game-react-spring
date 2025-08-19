// src/services/score.js

export function calcScore({ timeSec, attempts, hintUsed }) {
    const base = 1000;
    const timePenalty = timeSec * 5;       // 5 נק' על כל שנייה
    const attemptsPenalty = attempts * 20; // 20 נק' על כל ניחוש
    const hintPenalty = hintUsed ? 150 : 0; // אם השתמש ברמז, קנס קבוע

    return Math.max(0, base - timePenalty - attemptsPenalty - hintPenalty);
}
