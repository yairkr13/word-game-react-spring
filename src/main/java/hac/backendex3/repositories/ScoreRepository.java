package hac.backendex3.repositories;

import org.springframework.stereotype.Repository;

import java.io.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Repository for leaderboard persistence via Java Object Streams.
 * Thread-safe access using synchronized blocks to avoid race conditions.
 */
@Repository
public class ScoreRepository {

    /** The leaderboard file name as required. */
    private static final String SCORE_FILE = "scores.ser";
    private static final List<ScoreEntry> scores = new ArrayList<>();

    public ScoreRepository() { load(); }

    @SuppressWarnings("unchecked")
    private void load() {
        File f = new File(SCORE_FILE);
        if (!f.exists()) return;
        try (ObjectInputStream in = new ObjectInputStream(new FileInputStream(f))) {
            List<ScoreEntry> loaded = (List<ScoreEntry>) in.readObject();
            synchronized (scores) {
                scores.clear();
                scores.addAll(loaded);
            }
        } catch (IOException | ClassNotFoundException e) {
            throw new RuntimeException("Failed to load scores: " + e.getMessage(), e);
        }
    }

    private void save() {
        try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream(SCORE_FILE))) {
            synchronized (scores) {
                out.writeObject(scores);
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to save scores: " + e.getMessage(), e);
        }
    }

    public void add(ScoreEntry entry) {
        synchronized (scores) {
            scores.add(entry);
            save();
        }
    }

    public List<ScoreEntry> getAll() {
        synchronized (scores) {
            return new ArrayList<>(scores);
        }
    }

    public void clearAll() { // אופציונלי לפיתוח/בדיקות
        synchronized (scores) {
            scores.clear();
            save();
        }
    }
}
