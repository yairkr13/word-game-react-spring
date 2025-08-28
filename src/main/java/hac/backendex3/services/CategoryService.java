package hac.backendex3.services;

import hac.backendex3.repositories.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

/**
 * Service class for category management.
 * Wraps {@link CategoryRepository} and centralizes validation policy.
 */
@Service
public class CategoryService {

    private static final String NAME_RX = "^[a-z]{2,20}$";

    private final CategoryRepository repo;

    public CategoryService(CategoryRepository repo) {
        this.repo = repo;
    }

    /** Returns all categories sorted alphabetically. */
    public List<String> getAll() {
        return repo.getAll().stream().sorted().toList();
    }

    @SuppressWarnings("BooleanMethodIsAlwaysInverted")
    public boolean isValidName(String name) {
        if (name == null) return false;
        String n = name.trim().toLowerCase();
        return n.matches(NAME_RX);
    }

    /**
     * Preferred API: validates then adds.
     * @return true if added; false if invalid or already exists
     */
    public boolean addValidated(String name) {
        if (!isValidName(name)) return false;
        return repo.add(name); // repo normalizes
    }

    /**
     * Backward-compatible API: delegates to addValidated to avoid duplication.
     * If יש שימושים קיימים בקוד שקוראים ל-add – הם יקבלו את אותה התנהגות.
     */
    public boolean add(String name) {
        return addValidated(name);
    }

    /** Removes a category by name. */
    public boolean remove(String name) {
        return repo.remove(name);
    }

    /** Clears all categories. */
    @SuppressWarnings("unused")
    public void clearAll() {
        repo.clearAll();
    }
}
