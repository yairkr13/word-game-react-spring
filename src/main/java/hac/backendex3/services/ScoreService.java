package hac.backendex3.services;

import hac.backendex3.repositories.ScoreEntry;
import org.springframework.stereotype.Service;

import java.io.*;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service class for managing player scores.
 * <p>
 * Responsibilities:
 * <ul>
 *   <li>Maintain a single best score per nickname (case-insensitive).</li>
 *   <li>Allow submitting new scores (only updates if higher).</li>
 *   <li>Retrieve top-N scores, or all scores, sorted by score and submission time.</li>
 *   <li>Reset (clear all) scores.</li>
 *   <li>Persist scores to disk using serialization.</li>
 * </ul>
 */
@Service
public class ScoreService {

    /** In-memory map of best score per nickname (normalized = lowercase+trim). */
    private final Map<String, ScoreEntry> bestByNickname = new ConcurrentHashMap<>();

    /** Path to serialized scores file. */
    private static final String FILE = "src/main/java/hac/backendex3/data/scores.ser";

    /** Constructs the service and loads persisted scores from disk. */
    public ScoreService() { loadFromDisk(); }

    /**
     * Normalizes a nickname: trim + lowercase (locale ROOT).
     *
     * @param s raw nickname
     * @return normalized nickname string (empty if null)
     */
    public static String normalize(String s) {
        return s == null ? "" : s.trim().toLowerCase(Locale.ROOT);
    }

    /**
     * Submits a score for a given nickname.
     * <ul>
     *   <li>If the nickname does not exist yet, creates a new score entry.</li>
     *   <li>If it exists and the new score is higher, updates it.</li>
     *   <li>If the score is not higher, keeps the existing score unchanged.</li>
     * </ul>
     *
     * @param nicknameRaw raw nickname string
     * @param score       score value (may be negative)
     * @return the new/updated {@link ScoreEntry} if improved, or the existing entry otherwise
     * @throws IllegalArgumentException if nickname is empty after normalization
     */
    public synchronized ScoreEntry submit(String nicknameRaw, int score) {
        final String nick = normalize(nicknameRaw);
        if (nick.isEmpty()) throw new IllegalArgumentException("Nickname required");

        ScoreEntry existing = bestByNickname.get(nick);
        if (existing == null || score > existing.getScore()) {
            ScoreEntry updated = new ScoreEntry(nick, score, Instant.now());
            bestByNickname.put(nick, updated);
            saveToDisk();
            return updated;
        } else {
            return existing; // unchanged (not improved)
        }
    }

    /**
     * Retrieves the top-N scores.
     * <p>
     * Sorted by score descending, then by submission time ascending.
     *
     * @param limit maximum number of scores to return
     * @return list of top {@link ScoreEntry} objects
     */
    public List<ScoreEntry> top(int limit) {
        int lim = Math.max(0, limit);
        return bestByNickname.values().stream()
                .sorted(Comparator.comparingInt(ScoreEntry::getScore).reversed()
                        .thenComparing(ScoreEntry::getSubmittedAt))
                .limit(lim)
                .toList();
    }

    /**
     * Returns all scores, sorted by score descending and submission time ascending.
     *
     * @return list of all {@link ScoreEntry} objects
     */
    public List<ScoreEntry> all() {
        return bestByNickname.values().stream()
                .sorted(Comparator.comparingInt(ScoreEntry::getScore).reversed()
                        .thenComparing(ScoreEntry::getSubmittedAt))
                .toList();
    }

    /**
     * Clears all scores from memory and disk.
     */
    public synchronized void clearAll() {
        bestByNickname.clear();
        saveToDisk();
    }

    // ================== Persistence ==================

    /**
     * Loads scores map from disk (if file exists).
     * <p>
     * If the file is missing or corrupted, starts with an empty map.
     */
    @SuppressWarnings("unchecked")
    private void loadFromDisk() {
        File f = new File(FILE);
        if (!f.exists()) return;
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(f))) {
            Object obj = ois.readObject();
            if (obj instanceof Map<?, ?> map) {
                bestByNickname.clear();
                map.forEach((k, v) -> {
                    if (k instanceof String && v instanceof ScoreEntry se) {
                        bestByNickname.put((String) k, se);
                    }
                });
            }
        } catch (Exception ignored) {
            // if corrupted, ignore and start fresh
        }
    }

    /**
     * Persists the in-memory scores map to disk via serialization.
     * <p>
     * Creates parent directories if necessary.
     */
    private void saveToDisk() {
        try {
            File f = new File(FILE);
            File parent = f.getParentFile();
            if (parent != null && !parent.exists()) {
                if (!parent.mkdirs() && !parent.exists()) {
                    throw new IOException("Could not create directory: " + parent.getAbsolutePath());
                }
            }
            try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(f))) {
                oos.writeObject(bestByNickname);
            }
        } catch (IOException ignored) {
        }
    }
}
