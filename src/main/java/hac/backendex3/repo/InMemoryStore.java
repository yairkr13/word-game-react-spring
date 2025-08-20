package hac.backendex3.repo;

import hac.backendex3.model.Word;
import org.springframework.stereotype.Component;

import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.regex.Pattern;

@Component
public class InMemoryStore {

    private static final Pattern AZ = Pattern.compile("^[a-z]{2,20}$", Pattern.CASE_INSENSITIVE);

    // שמירה בזיכרון: קטגוריה -> רשימת מילים
    private final Map<String, List<Word>> data = new ConcurrentHashMap<>();

    public InMemoryStore() {
        // זרעי התחלתיים (אפשר לשנות/להרחיב)
        data.put("animals", new ArrayList<>(List.of(
                new Word("animals", "dog", "Barks"),
                new Word("animals", "cat", "Meows"),
                new Word("animals", "lion", "King of the jungle")
        )));
        data.put("names", new ArrayList<>(List.of(
                new Word("names", "david", "Common Hebrew name"),
                new Word("names", "sara", "Biblical matriarch")
        )));
        data.put("empty", new ArrayList<>()); // קטגוריה ריקה לדוגמה
    }

    // --- קטגוריות ---
    public List<String> categories() {
        List<String> out = new ArrayList<>(data.keySet());
        Collections.sort(out);
        return out;
    }

    /** הוספת קטגוריה ריקה (A–Z, 2–20) – מחזיר false אם לא תקין או קיים כבר */
    public boolean addCategory(String name) {
        if (name == null) return false;
        String n = name.trim().toLowerCase();
        if (!AZ.matcher(n).matches()) return false;
        return data.putIfAbsent(n, new ArrayList<>()) == null;
    }

    /** מחיקת קטגוריה וכל מילותיה – true אם הייתה קיימת */
    public boolean removeCategory(String name) {
        if (name == null) return false;
        return data.remove(name.trim().toLowerCase()) != null;
    }

    // --- מילים ---
    /** רשימת מילים בקטגוריה (אם הקטגוריה קיימת) */
    public Optional<List<Word>> listByCategory(String category) {
        if (category == null) return Optional.empty();
        List<Word> list = data.get(category.trim().toLowerCase());
        if (list == null) return Optional.empty();
        // מחזירים עותק כדי לאפשר קריאה בלבד
        return Optional.of(List.copyOf(list));
    }

    /** מילה אקראית בקטגוריה (אם יש) */
    public Optional<Word> randomByCategory(String category) {
        return listByCategory(category).flatMap(list -> {
            if (list.isEmpty()) return Optional.empty();
            return Optional.of(list.get(new Random().nextInt(list.size())));
        });
    }

    /** הוספת מילה (A–Z, 2–20) + hint חובה; מונע כפילויות לפי (category, word) */
    public boolean addWord(String category, String word, String hint) {
        if (category == null || word == null || hint == null) return false;
        String c = category.trim().toLowerCase();
        String w = word.trim().toLowerCase();
        String h = hint.trim();
        if (!AZ.matcher(c).matches() || !AZ.matcher(w).matches() || h.isEmpty()) return false;

        List<Word> list = data.computeIfAbsent(c, k -> new ArrayList<>());
        boolean exists = list.stream().anyMatch(e ->
                e.getWord().equalsIgnoreCase(w));
        if (exists) return false;

        list.add(new Word(c, w, h));
        return true;
    }

    /** מחיקת מילה ע"פ (category, word) – true אם נמחקה */
    public boolean removeWord(String category, String word) {
        if (category == null || word == null) return false;
        String c = category.trim().toLowerCase();
        String w = word.trim().toLowerCase();
        List<Word> list = data.get(c);
        if (list == null) return false;
        return list.removeIf(e -> e.getWord().equalsIgnoreCase(w));
    }
}
