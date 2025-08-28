package hac.backendex3.repositories;

import org.springframework.stereotype.Repository;

import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

/**
 * Repository for in-memory category management.
 * <p>
 * Notes:
 * <ul>
 *   <li>Categories are stored in a {@link HashSet} and are unique, normalized (trimmed, lower-cased).</li>
 *   <li>No persistence is performed — the set is cleared on every application restart.</li>
 *   <li>All operations are synchronized for thread safety.</li>
 * </ul>
 */
@Repository
public class CategoryRepository {

    private final Set<String> categories = new HashSet<>();

    /**
     * Creates a new empty category repository.
     * <p>
     * No loading from disk — always starts empty.
     */
    public CategoryRepository() {
        // intentionally empty
    }

    /**
     * Retrieves all categories.
     *
     * @return a new {@link HashSet} containing all category names (never null)
     */
    public synchronized Set<String> getAll() {
        return new HashSet<>(categories);
    }

    /**
     * Adds a category to the repository.
     * <p>
     * The name is normalized (trimmed, lower-cased). Empty strings are rejected.
     *
     * @param name the category name
     * @return true if added successfully, false if empty or already existed
     */
    public synchronized boolean add(String name) {
        String n = normalize(name);
        return !n.isEmpty() && categories.add(n);
    }

    /**
     * Removes a category by name.
     * <p>
     * The name is normalized before lookup.
     *
     * @param name category name to remove
     * @return true if removed, false if not present
     */
    public synchronized boolean remove(String name) {
        String n = normalize(name);
        return categories.remove(n);
    }

    /**
     * Clears all categories.
     */
    public synchronized void clearAll() {
        categories.clear();
    }

    /**
     * Normalizes a category string:
     * <ul>
     *   <li>null → ""</li>
     *   <li>trims whitespace</li>
     *   <li>converts to lowercase</li>
     * </ul>
     *
     * @param s input string (may be null)
     * @return normalized string (never null)
     */
    private static String normalize(String s) {
        return Objects.toString(s, "").trim().toLowerCase();
    }
}
