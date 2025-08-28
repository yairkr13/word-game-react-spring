package hac.backendex3.repositories;

import org.springframework.stereotype.Repository;

import java.io.*;
import java.util.ArrayList;
import java.util.List;

/**
 * Repository for leaderboard persistence.
 * <p>
 * Stores {@link ScoreEntry} objects in memory and persists them to disk
 * using Java object serialization ({@code scores.ser}).
 * <ul>
 *   <li>All access is synchronized on the shared list for thread safety.</li>
 *   <li>Provides basic CRUD: add, list all, clear all.</li>
 * </ul>
 */
@Repository
public class ScoreRepository {

    /** Serialized leaderboard file name. */
    private static final String SCORE_FILE = "scores.ser";

    /** In-memory list of scores (shared & synchronized). */
    private static final List<ScoreEntry> scores = new ArrayList<>();

    /**
     * Creates a new repository and loads scores from disk if available.
     */
    public ScoreRepository() { load(); }

    /**
     * Loads scores from the serialized file into memory.
     * <p>
     * If the file does not exist, nothing is loaded.
     *
     * @throws RuntimeException if I/O or deserialization fails
     */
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

    /**
     * Saves the in-memory scores list to disk.
     *
     * @throws RuntimeException if writing fails
     */
    private void save() {
        try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream(SCORE_FILE))) {
            synchronized (scores) {
                out.writeObject(scores);
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to save scores: " + e.getMessage(), e);
        }
    }

    /**
     * Adds a new score entry and persists the updated list.
     *
     * @param entry score entry to add
     */
    public void add(ScoreEntry entry) {
        synchronized (scores) {
            scores.add(entry);
            save();
        }
    }

    /**
     * Returns all stored scores as a defensive copy.
     *
     * @return new {@link ArrayList} of all {@link ScoreEntry}
     */
    public List<ScoreEntry> getAll() {
        synchronized (scores) {
            return new ArrayList<>(scores);
        }
    }

    /**
     * Clears all scores and persists the change.
     * <p>
     * Intended for testing or development resets.
     */
    public void clearAll() {
        synchronized (scores) {
            scores.clear();
            save();
        }
    }
}
