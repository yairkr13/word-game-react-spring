package hac.backendex3.services;

import hac.backendex3.repositories.ScoreEntry;
import hac.backendex3.repositories.ScoreRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service for scoreboard business logic.
 * Responsibilities:
 * - Keep a single best score per nickname (case-insensitive).
 * - Submit new scores (update only if higher).
 * - Provide top-N and full sorted listing.
 * - Clear all scores.
 * Persistence is delegated to {@link ScoreRepository}.
 */
@Service
public class ScoreService {

    /** In-memory map: normalized nickname → best ScoreEntry. */
    private final Map<String, ScoreEntry> bestByNickname = new ConcurrentHashMap<>();

    private final ScoreRepository repo;

    public ScoreService(ScoreRepository repo) {
        this.repo = repo;
        bestByNickname.putAll(repo.loadBestByNickname());
    }

    /** Normalize nickname: trim + lowercase. */
    private static String normalize(String s) {
        return s == null ? "" : s.trim().toLowerCase(Locale.ROOT);
    }

    /**
     * Submit a score for a nickname:
     * - Creates new entry if not exists.
     * - Updates only if the new score is higher.
     *
     * @param nicknameRaw raw nickname
     * @param score       score value (can be negative)
     * @return stored {@link ScoreEntry} (new or existing)
     * @throws IllegalArgumentException if nickname is empty after normalization
     */
    public synchronized ScoreEntry submit(String nicknameRaw, int score) {
        String nick = normalize(nicknameRaw);
        if (nick.isEmpty()) throw new IllegalArgumentException("Nickname required");

        ScoreEntry existing = bestByNickname.get(nick);
        if (existing == null || score > existing.getScore()) {
            ScoreEntry updated = new ScoreEntry(nick, score, Instant.now());
            bestByNickname.put(nick, updated);
            repo.saveBestByNickname(bestByNickname);
            return updated;
        }
        return existing;
    }

    /**
     * Top-N scores, sorted by score desc, then time asc.
     * @param limit max number of rows
     */
    public List<ScoreEntry> top(int limit) {
        int lim = Math.max(0, limit);
        return bestByNickname.values().stream()
                .sorted(Comparator.comparingInt(ScoreEntry::getScore).reversed()
                        .thenComparing(ScoreEntry::getSubmittedAt))
                .limit(lim)
                .toList();
    }

    /** All scores, sorted by score desc, then time asc. */
    public List<ScoreEntry> all() {
        return bestByNickname.values().stream()
                .sorted(Comparator.comparingInt(ScoreEntry::getScore).reversed()
                        .thenComparing(ScoreEntry::getSubmittedAt))
                .toList();
    }

    /** Clear all scores (memory + persistence). */
    public synchronized void clearAll() {
        bestByNickname.clear();
        repo.saveBestByNickname(bestByNickname);
    }
}
