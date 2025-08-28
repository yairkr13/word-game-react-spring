package hac.backendex3.services;

import hac.backendex3.repositories.WordEntry;
import hac.backendex3.util.FileIO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * Service class for managing words in the game.
 */
@Service
public class WordService {

    private static final Logger log = LoggerFactory.getLogger(WordService.class);

    /** Path to persistence file (aligned with WordInit). */
    private static final String STORE_FILE = "words.ser";

    /** In-memory word store (id → WordEntry). */
    private final Map<String, WordEntry> store = new ConcurrentHashMap<>();
    private final Random rnd = new Random();

    public WordService() { loadFromDisk(); }

    // ===== Public API =====

    public List<WordEntry> getAllWords() {
        return new ArrayList<>(store.values());
    }

    /** Distinct categories from stored words (lowercased). */
    public List<String> getCategories() {
        return store.values().stream()
                .map(WordEntry::getCategory)
                .filter(Objects::nonNull)
                .distinct()
                .sorted()
                .toList();
    }

    /** Random word from category (case-insensitive). */
    public WordEntry getRandomWordByCategory(String category) {
        if (category == null) return null;
        String norm = category.trim().toLowerCase(Locale.ROOT);
        List<WordEntry> list = store.values().stream()
                .filter(e -> e.getCategory() != null && e.getCategory().equalsIgnoreCase(norm))
                .toList();
        if (list.isEmpty()) return null;
        return list.get(rnd.nextInt(list.size()));
    }

    /**
     * Adds a word.
     *  - Reject duplicate (same category+word, case-insensitive)
     *  - Ensure id exists
     *  - Persist
     */
    public synchronized boolean addWord(WordEntry entry) {
        // Safety normalization (in case caller didn't)
        if (entry.getCategory() != null) {
            entry.setCategory(entry.getCategory());
        }
        if (entry.getWord() != null) {
            entry.setWord(entry.getWord());
        }

        boolean exists = store.values().stream().anyMatch(e ->
                Objects.equals(nullSafeLower(e.getCategory()), nullSafeLower(entry.getCategory())) &&
                        Objects.equals(nullSafeUpper(e.getWord()), nullSafeUpper(entry.getWord()))
        );
        if (exists) return false;

        if (entry.getId() == null || entry.getId().isBlank()) {
            entry.setId(UUID.randomUUID().toString());
        }
        store.put(entry.getId(), entry);
        saveToDisk();
        return true;
    }

    public synchronized boolean removeWordById(String id) {
        boolean removed = store.remove(id) != null;
        if (removed) saveToDisk();
        return removed;
    }

    // ===== Persistence =====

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
            } else if (obj instanceof List<?> list) { // legacy flat list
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

    /** Save store -> disk as Map<category, List<WordEntry>> using FileIO utility. */
    private synchronized void saveToDisk() {
        try {
            Map<String, List<WordEntry>> grouped = store.values().stream()
                    .collect(Collectors.groupingBy(
                            e -> Optional.ofNullable(e.getCategory()).orElse(""),
                            LinkedHashMap::new,
                            Collectors.toList()
                    ));
            FileIO.writeObject(new File(STORE_FILE), (Serializable) grouped);
            log.debug("saved {} words into '{}'", store.size(), STORE_FILE);
        } catch (IOException e) {
            log.warn("failed to save words to '{}': {}", STORE_FILE, e.toString());
            log.debug("saveToDisk stacktrace", e);
        }
    }

    private static void putIfWordEntry(Map<String, WordEntry> tmp, Object o) {
        if (o instanceof WordEntry we) {
            if (we.getId() == null || we.getId().isBlank()) {
                we.setId(UUID.randomUUID().toString());
            }
            // Ensure normalization on load (defensive)
            we.setCategory(we.getCategory());
            we.setWord(we.getWord());
            tmp.put(we.getId(), we);
        }
    }

    private static String nullSafeLower(String s) { return s == null ? null : s.toLowerCase(Locale.ROOT); }
    private static String nullSafeUpper(String s) { return s == null ? null : s.toUpperCase(Locale.ROOT); }
}
