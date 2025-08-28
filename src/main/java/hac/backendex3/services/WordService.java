package hac.backendex3.services;

import hac.backendex3.repositories.WordEntry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Service class for managing words in the game.
 * <p>
 * Responsibilities:
 * <ul>
 *   <li>Maintain in-memory store of {@link WordEntry} objects</li>
 *   <li>Support CRUD operations (add, remove, update, get)</li>
 *   <li>Provide category aggregation and random selection</li>
 *   <li>Persist the store to disk via Java serialization</li>
 *   <li>Support backward compatibility with older storage formats</li>
 * </ul>
 */
@Service
public class WordService {

    private static final Logger log = LoggerFactory.getLogger(WordService.class);

    /** Path to persistence file. */
    private static final String STORE_FILE = "src/main/java/hac/backendex3/tools/words.ser";

    /** In-memory word store (id → WordEntry). */
    private final Map<String, WordEntry> store = new ConcurrentHashMap<>();

    private final Random rnd = new Random();

    /** Constructs the service and loads data from disk if available. */
    public WordService() { loadFromDisk(); }

    // ===== Public API =====

    /**
     * Retrieves all words currently stored.
     *
     * @return list of all {@link WordEntry}
     */
    public List<WordEntry> getAllWords() {
        return new ArrayList<>(store.values());
    }

    /**
     * Returns distinct categories derived from stored words.
     *
     * @return sorted list of unique lowercased category names
     */
    public List<String> getCategories() {
        return store.values().stream()
                .map(WordEntry::getCategory)
                .filter(Objects::nonNull)
                .map(String::toLowerCase)
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    /**
     * Retrieves a random word from a given category.
     *
     * @param category category name (case-insensitive)
     * @return random {@link WordEntry}, or null if none found
     */
    public WordEntry getRandomWordByCategory(String category) {
        List<WordEntry> list = store.values().stream()
                .filter(e -> e.getCategory() != null && e.getCategory().equalsIgnoreCase(category))
                .toList();
        if (list.isEmpty()) return null;
        return list.get(rnd.nextInt(list.size()));
    }

    /**
     * Adds a new word entry.
     * <ul>
     *   <li>Rejects duplicates (same category+word, case-insensitive).</li>
     *   <li>Generates a new UUID if {@code id} is missing.</li>
     *   <li>Persists changes to disk.</li>
     * </ul>
     *
     * @param entry the {@link WordEntry} to add
     * @return true if added successfully, false if duplicate
     */
    public synchronized boolean addWord(WordEntry entry) {
        boolean exists = store.values().stream().anyMatch(e ->
                e.getCategory() != null && e.getCategory().equalsIgnoreCase(entry.getCategory()) &&
                        e.getWord() != null && e.getWord().equalsIgnoreCase(entry.getWord())
        );
        if (exists) return false;

        if (entry.getId() == null || entry.getId().isBlank()) {
            entry.setId(UUID.randomUUID().toString());
        }
        store.put(entry.getId(), entry);
        saveToDisk();
        return true;
    }

    /**
     * Removes a word by its unique identifier.
     *
     * @param id the word id
     * @return true if removed, false if not found
     */
    public synchronized boolean removeWordById(String id) {
        boolean removed = store.remove(id) != null;
        if (removed) saveToDisk();
        return removed;
    }

    /**
     * Updates a word by its id with values from another entry.
     *
     * @param id    word id to update
     * @param entry new values to apply
     * @return updated {@link WordEntry}, or null if not found
     */
    public synchronized WordEntry updateWordById(String id, WordEntry entry) {
        WordEntry current = store.get(id);
        if (current == null) return null;
        current.setCategory(entry.getCategory());
        current.setWord(entry.getWord());
        current.setHint(entry.getHint());
        saveToDisk();
        return current;
    }

    /**
     * Finds a word entry by its word value (case-insensitive).
     *
     * @param word the word string
     * @return matching {@link WordEntry}, or null if not found
     */
    public WordEntry getWord(String word) {
        if (word == null) return null;
        return store.values().stream()
                .filter(e -> word.equalsIgnoreCase(e.getWord()))
                .findFirst().orElse(null);
    }

    // ===== Persistence =====

    /**
     * Loads words from disk into memory.
     * <p>
     * Supports:
     * <ul>
     *   <li>{@code Map<String, List<WordEntry>>} format (new)</li>
     *   <li>{@code List<WordEntry>} format (legacy)</li>
     * </ul>
     * Logs warnings and falls back to empty store if loading fails.
     */
    @SuppressWarnings("unchecked")
    private synchronized void loadFromDisk() {
        File f = new File(STORE_FILE);
        if (!f.exists()) {
            log.info("words file '{}' not found – starting with empty store", STORE_FILE);
            store.clear();
            return;
        }
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(f))) {
            Object obj = ois.readObject();
            Map<String, WordEntry> tmp = new LinkedHashMap<>();

            if (obj instanceof Map<?, ?> map) {
                map.forEach((k, v) -> {
                    if (v instanceof List<?> list) {
                        for (Object o : list) putIfWordEntry(tmp, o);
                    }
                });
            } else if (obj instanceof List<?> list) {
                for (Object o : list) putIfWordEntry(tmp, o);
            } else {
                log.warn("unknown structure in words file '{}'; starting empty", STORE_FILE);
            }

            store.clear();
            store.putAll(tmp);
            log.info("loaded {} words from '{}'", store.size(), STORE_FILE);
        } catch (Exception e) {
            log.warn("failed to load words from '{}': {}", STORE_FILE, e.toString());
            log.debug("loadFromDisk stacktrace", e);
            store.clear();
        }
    }

    /**
     * Helper to safely put a deserialized object into the temp map if it's a WordEntry.
     *
     * @param tmp map being built
     * @param o   object to test and insert
     */
    private static void putIfWordEntry(Map<String, WordEntry> tmp, Object o) {
        if (o instanceof WordEntry we) {
            if (we.getId() == null || we.getId().isBlank()) {
                we.setId(UUID.randomUUID().toString());
            }
            tmp.put(we.getId(), we);
        }
    }

    /**
     * Saves the in-memory store to disk.
     * <p>
     * Groups words by category into a map {@code category → List<WordEntry>} and serializes it.
     * Creates parent directories if necessary. Logs failures instead of throwing.
     */
    private synchronized void saveToDisk() {
        try {
            File f = new File(STORE_FILE);
            File parent = f.getParentFile();
            if (parent != null && !parent.exists()) {
                if (!parent.mkdirs() && !parent.exists()) {
                    throw new IOException("Could not create directory: " + parent.getAbsolutePath());
                }
            }
            try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(f))) {
                Map<String, List<WordEntry>> grouped = store.values().stream()
                        .collect(Collectors.groupingBy(
                                e -> Optional.ofNullable(e.getCategory()).orElse(""),
                                LinkedHashMap::new,
                                Collectors.toList()
                        ));
                oos.writeObject(grouped);
                log.debug("saved {} words into '{}'", store.size(), STORE_FILE);
            }
        } catch (IOException e) {
            log.warn("failed to save words to '{}': {}", STORE_FILE, e.toString());
            log.debug("saveToDisk stacktrace", e);
        }
    }
}
