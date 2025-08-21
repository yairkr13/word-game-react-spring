package hac.backendex3.services;

import hac.backendex3.repositories.WordEntry;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

@Service
public class WordService {

    // “מאגר” בזיכרון כדי לרוץ מיד. אפשר להחליף אח״כ ל-DB.
    private final Map<String, WordEntry> store = new ConcurrentHashMap<>();
    private final Random rnd = new Random();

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

    public boolean addWord(WordEntry entry) {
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
        return true;
    }

    public boolean removeWordById(String id) {
        return store.remove(id) != null;
    }

    public WordEntry updateWordById(String id, WordEntry entry) {
        WordEntry current = store.get(id);
        if (current == null) return null;
        current.setCategory(entry.getCategory());
        current.setWord(entry.getWord());
        current.setHint(entry.getHint());
        return current;
    }

    public WordEntry getWord(String word) {
        if (word == null) return null;
        return store.values().stream()
                .filter(e -> word.equalsIgnoreCase(e.getWord()))
                .findFirst().orElse(null);
    }
}
