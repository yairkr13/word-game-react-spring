package hac.backendex3.services;

import hac.backendex3.repositories.WordEntry;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.*;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class WordService {

    private static final Logger log = LoggerFactory.getLogger(WordService.class);

    // קובץ התמדה: בתוך הפרויקט, תחת data/
    private static final String STORE_FILE = "src/main/java/hac/backendex3/tools/words.ser";

    // “מאגר” בזיכרון כדי לרוץ מיד. אפשר להחליף אח״כ ל-DB.
    private final Map<String, WordEntry> store = new ConcurrentHashMap<>();
    private final Random rnd = new Random();

    public WordService() {
        loadFromDisk(); // טוען אם קיים words.ser
    }

    public List<WordEntry> getAllWords() {
        return new ArrayList<>(store.values());
    }

    // אם ה־IDE מתעקש שזה "לא בשימוש" אצלך, אפשר להפעיל את השורה הבאה:
    // @SuppressWarnings("unused")
    public List<String> getCategories() {
        return store.values().stream()
                .map(WordEntry::getCategory)
                .filter(Objects::nonNull)
                .map(String::toLowerCase)
                .distinct()
                .sorted()
                .collect(Collectors.toList());
    }

    public WordEntry getRandomWordByCategory(String category) {
        List<WordEntry> list = store.values().stream()
                .filter(e -> e.getCategory() != null && e.getCategory().equalsIgnoreCase(category))
                .toList();
        if (list.isEmpty()) return null;
        return list.get(rnd.nextInt(list.size()));
    }

    public synchronized boolean addWord(WordEntry entry) {
        // מניעת כפילויות לפי (category+word), לא רק לפי id
        boolean exists = store.values().stream().anyMatch(e ->
                e.getCategory() != null && e.getCategory().equalsIgnoreCase(entry.getCategory()) &&
                        e.getWord() != null && e.getWord().equalsIgnoreCase(entry.getWord())
        );
        if (exists) return false;

        if (entry.getId() == null || entry.getId().isBlank()) {
            entry.setId(UUID.randomUUID().toString());
        }
        store.put(entry.getId(), entry);
        saveToDisk(); // ← נשמר לדיסק
        return true;
    }

    public synchronized boolean removeWordById(String id) {
        boolean removed = store.remove(id) != null;
        if (removed) saveToDisk(); // ← נשמר לדיסק
        return removed;
    }

    // אם ה־IDE מתעקש שזה "לא בשימוש", אפשר להפעיל:
    // @SuppressWarnings("unused")
    public synchronized WordEntry updateWordById(String id, WordEntry entry) {
        WordEntry current = store.get(id);
        if (current == null) return null;
        current.setCategory(entry.getCategory());
        current.setWord(entry.getWord());
        current.setHint(entry.getHint());
        saveToDisk(); // ← נשמר לדיסק
        return current;
    }

    // אם ה־IDE מתעקש שזה "לא בשימוש", אפשר להפעיל:
    // @SuppressWarnings("unused")
    public WordEntry getWord(String word) {
        if (word == null) return null;
        return store.values().stream()
                .filter(e -> word.equalsIgnoreCase(e.getWord()))
                .findFirst().orElse(null);
    }

    // ================== התמדה בינארית ==================

    private synchronized void loadFromDisk() {
        File f = new File(STORE_FILE);
        if (!f.exists()) {
            log.info("words file '{}' not found – starting with empty store", STORE_FILE);
            return;
        }
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(f))) {
            Object obj = ois.readObject();

            Map<String, WordEntry> tmp = new LinkedHashMap<>();

            if (obj instanceof Map<?, ?> map) {
                // פורמט קנוני: category -> List<WordEntry>
                map.forEach((k, v) -> {
                    if (v instanceof List<?> list) {
                        for (Object o : list) {
                            putIfWordEntry(tmp, o);
                        }
                    }
                });
            } else if (obj instanceof List<?> list) {
                // תמיכה לאחור: רק List<WordEntry>
                for (Object o : list) {
                    putIfWordEntry(tmp, o);
                }
            }

            if (!tmp.isEmpty()) {
                store.clear();
                store.putAll(tmp);
                log.info("loaded {} words from '{}'", store.size(), STORE_FILE);
            } else {
                log.warn("words file '{}' loaded but contained no entries", STORE_FILE);
            }
        } catch (Exception e) {
            // אם הקובץ פגום – מתחילים נקי
            log.warn("failed to load words from '{}': {}", STORE_FILE, e.toString());
            log.debug("loadFromDisk stacktrace", e);
        }
    }

    private static void putIfWordEntry(Map<String, WordEntry> tmp, Object o) {
        if (o instanceof WordEntry we) {
            if (we.getId() == null || we.getId().isBlank()) {
                we.setId(UUID.randomUUID().toString());
            }
            tmp.put(we.getId(), we);
        }
    }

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
                // שומר בפורמט: category -> List<WordEntry>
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
