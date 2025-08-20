import { useCallback, useEffect, useState } from "react";
import { getLeaderboard } from "../services/score";

export default function useLeaderboard() {
    const [scores, setScores] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchLeaderboard = useCallback(async () => {
        try {
            setLoading(true);
            setError("");
            // כרגע לוקאלי; כשתהיה API אמיתית, תחליף כאן ל-fetch('/api/scores')
            const data = getLeaderboard();
            setScores(data);
        } catch (e) {
            setError("Failed to load leaderboard");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchLeaderboard(); }, [fetchLeaderboard]);

    return { scores: scores || [], loading, error, fetchLeaderboard };
}
