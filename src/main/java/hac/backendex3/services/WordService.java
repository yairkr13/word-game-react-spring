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

    // קובץ ההתמדה היחיד: גם מקור ברירת-מחדל (נוצר ע"י WordInit) וגם יעד לשמירה של שינויים
    private static final String STORE_FILE = "src/main/java/hac/backendex3/tools/words.ser";

    // מאגר בזיכרון
    private final Map<String, WordEntry> store = new ConcurrentHashMap<>();
    private final Random rnd = new Random();

    public WordService() {
        loadFromDisk(); // אם אין קובץ – מתחילים ריק
    }

    // ===== Public API =====

    public List<WordEntry> getAllWords() {
        return new ArrayList<>(store.values());
    }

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
        // מניעת כפילויות לפי (category + word)
        boolean exists = store.values().stream().anyMatch(e ->
                e.getCategory() != null && e.getCategory().equalsIgnoreCase(entry.getCategory()) &&
                        e.getWord() != null && e.getWord().equalsIgnoreCase(entry.getWord())
        );
        if (exists) return false;

        if (entry.getId() == null || entry.getId().isBlank()) {
            entry.setId(UUID.randomUUID().toString());
        }
        store.put(entry.getId(), entry);
        saveToDisk(); // ייצור קובץ אם לא קיים
        return true;
    }

    public synchronized boolean removeWordById(String id) {
        boolean removed = store.remove(id) != null;
        if (removed) saveToDisk();
        return removed;
    }

    public synchronized WordEntry updateWordById(String id, WordEntry entry) {
        WordEntry current = store.get(id);
        if (current == null) return null;
        current.setCategory(entry.getCategory());
        current.setWord(entry.getWord());
        current.setHint(entry.getHint());
        saveToDisk();
        return current;
    }

    public WordEntry getWord(String word) {
        if (word == null) return null;
        return store.values().stream()
                .filter(e -> word.equalsIgnoreCase(e.getWord()))
                .findFirst().orElse(null);
    }

    // ===== Persistence (Object Streams) =====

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
                // פורמט: category -> List<WordEntry>
                map.forEach((k, v) -> {
                    if (v instanceof List<?> list) {
                        for (Object o : list) {
                            putIfWordEntry(tmp, o);
                        }
                    }
                });
            } else if (obj instanceof List<?> list) {
                // תמיכה לאחור: List<WordEntry>
                for (Object o : list) {
                    putIfWordEntry(tmp, o);
                }
            } else {
                log.warn("unknown structure in words file '{}'; starting empty", STORE_FILE);
            }

            store.clear();
            store.putAll(tmp);
            log.info("loaded {} words from '{}'", store.size(), STORE_FILE);
        } catch (Exception e) {
            log.warn("failed to load words from '{}': {}", STORE_FILE, e.toString());
            log.debug("loadFromDisk stacktrace", e);
            store.clear(); // קובץ פגום? מתחילים ריק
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
