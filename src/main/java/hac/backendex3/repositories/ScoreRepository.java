package hac.backendex3.repositories;
import hac.backendex3.util.FileIO;

import org.springframework.stereotype.Repository;

import java.io.*;
import java.util.HashMap;
import java.util.Map;

/**
 * Repository for persisting the best-score map using Java serialization.
 * Responsibility: load/save the whole map (nickname → ScoreEntry).
 */
@Repository
public class ScoreRepository {

    /** Serialized file path (keep stable across runs). */
    private static final String FILE = "src/main/java/hac/backendex3/data/scores.ser";

    /**
     * Loads the whole map from disk.
     * If missing/corrupt, returns an empty map.
     *
     * @return new mutable map (never null)
     */
    public Map<String, ScoreEntry> loadBestByNickname() {
        File f = new File(FILE);
        if (!f.exists()) return new HashMap<>();
        try (ObjectInputStream in = new ObjectInputStream(new FileInputStream(f))) {
            Object obj = in.readObject();
            if (obj instanceof Map<?, ?> map) {
                Map<String, ScoreEntry> out = new HashMap<>();
                map.forEach((k, v) -> {
                    if (k instanceof String s && v instanceof ScoreEntry se) out.put(s, se);
                });
                return out;
            }
            return new HashMap<>();
        } catch (Exception ignored) {
            return new HashMap<>();
        }
    }

    /**
     * Saves the whole map to disk. Creates parent directories if needed.
     *
     * @param map in-memory map (nickname → ScoreEntry)
     */
    public void saveBestByNickname(Map<String, ScoreEntry> map) {
        try {
            FileIO.writeObject(new File(FILE), (Serializable) map);
        } catch (IOException e) {
            // עדיף לא לבלוע חריגות; לכל הפחות לוג
            // e.printStackTrace();
        }
    }
}
