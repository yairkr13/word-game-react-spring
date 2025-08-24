package hac.backendex3.repositories;

import org.springframework.stereotype.Repository;

import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

/** In-memory categories only (no persistence across restarts). */
@Repository
public class CategoryRepository {

    private final Set<String> categories = new HashSet<>();

    public CategoryRepository() {
        // אין טעינה מקובץ — מתחילים ריק בכל ריצה
    }

    public synchronized Set<String> getAll() {
        return new HashSet<>(categories);
    }

    public synchronized boolean add(String name) {
        String n = normalize(name);
        return !n.isEmpty() && categories.add(n);
    }

    public synchronized boolean remove(String name) {
        String n = normalize(name);
        return categories.remove(n);
    }

    public synchronized void clearAll() {
        categories.clear();
    }

    private static String normalize(String s) {
        return Objects.toString(s, "").trim().toLowerCase();
    }
}
