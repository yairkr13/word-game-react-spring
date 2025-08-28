package hac.backendex3.services;

import hac.backendex3.repositories.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.*;

/**
 * Service class for category management.
 * <p>
 * Wraps {@link CategoryRepository} and provides business-level operations:
 * <ul>
 *   <li>Retrieve all categories (sorted alphabetically)</li>
 *   <li>Add new categories with validation</li>
 *   <li>Remove categories with validation</li>
 *   <li>Clear all categories</li>
 * </ul>
 */
@Service
public class CategoryService {

    private final CategoryRepository repo;

    /**
     * Constructs a new CategoryService.
     *
     * @param repo underlying repository used for storage
     */
    public CategoryService(CategoryRepository repo) {
        this.repo = repo;
    }

    /**
     * Returns all categories sorted alphabetically.
     *
     * @return sorted list of category names (never null)
     */
    public List<String> getAll() {
        return repo.getAll().stream().sorted().toList();
    }

    /**
     * Adds a new category if the name is valid.
     * <p>
     * Validation: must not be {@code null} or blank after trimming.
     *
     * @param name category name
     * @return true if added successfully, false if invalid or already existed
     */
    public boolean add(String name) {
        if (name == null || name.trim().isEmpty()) return false;
        return repo.add(name);
    }

    /**
     * Removes a category by name.
     * <p>
     * Validation: must not be {@code null} or blank after trimming.
     *
     * @param name category name
     * @return true if removed successfully, false if invalid or not found
     */
    public boolean remove(String name) {
        if (name == null || name.trim().isEmpty()) return false;
        return repo.remove(name);
    }

    /**
     * Clears all categories.
     */
    public void clearAll() {
        repo.clearAll();
    }
}
