package hac.backendex3.controllers;

import hac.backendex3.repositories.WordEntry;
import hac.backendex3.services.CategoryService;
import hac.backendex3.services.WordService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * REST controller for category management.
 * <p>
 * Endpoints:
 * <ul>
 *   <li><b>GET</b>    {@code /api/categories} — Returns the union of explicit categories and
 *       any categories inferred from existing words.</li>
 *   <li><b>POST</b>   {@code /api/categories} — Creates a new category.
 *       Request body: {@code {"name": "<letters only, 2–20>"}}.</li>
 *   <li><b>DELETE</b> {@code /api/categories/{name}} — Deletes a category (if present) and
 *       removes all words that belong to it.</li>
 * </ul>
 */
@RestController
@RequestMapping("/api")
public class CategoriesController {

    private final CategoryService categories;
    private final WordService words;

    /**
     * Constructs the controller with required services.
     *
     * @param categories category service for explicit list management
     * @param words      word service for querying/removing words by category
     */
    public CategoriesController(CategoryService categories, WordService words) {
        this.categories = categories;
        this.words = words;
    }

    /**
     * Returns all category names known to the system.
     * <p>
     * The result is the <i>union</i> of:
     * <ol>
     *   <li>Explicit categories stored by {@link CategoryService}</li>
     *   <li>Categories found on existing words via {@link WordService#getAllWords()}</li>
     * </ol>
     * The response is a sorted list of lower-cased category names.
     *
     * @return 200 OK with a sorted list of category names
     */
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getAll() {
        // union of explicit categories + categories that appear on existing words
        Set<String> union = new HashSet<>(categories.getAll());
        for (WordEntry e : words.getAllWords()) {
            if (e.getCategory() != null && !e.getCategory().isBlank())
                union.add(e.getCategory().toLowerCase());
        }
        List<String> out = union.stream().sorted().toList();
        return ResponseEntity.ok(out);
    }

    /**
     * Creates a new category.
     * <p>
     * Validation rules for {@code name} (case-insensitive):
     * <ul>
     *   <li>Length: 2–20</li>
     *   <li>Characters: English letters only ({@code ^[a-z]+$})</li>
     * </ul>
     *
     * @param body request payload map; expects key {@code "name"}
     * @return
     * <ul>
     *   <li>201 CREATED on success (empty body)</li>
     *   <li>400 BAD_REQUEST with {@code {"error":"INVALID_CATEGORY_NAME"}} if validation fails</li>
     *   <li>409 CONFLICT with {@code {"error":"CATEGORY_EXISTS"}} if category already exists</li>
     * </ul>
     */
    @PostMapping("/categories")
    public ResponseEntity<?> create(@RequestBody Map<String, Object> body) {
        String name = Objects.toString(body.get("name"), "").trim().toLowerCase();
        if (name.length() < 2 || name.length() > 20 || !name.matches("^[a-z]+$")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "INVALID_CATEGORY_NAME"));
        }
        boolean added = categories.add(name);
        if (!added) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "CATEGORY_EXISTS"));
        }
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /**
     * Deletes a category and all words associated with it.
     * <p>
     * Behavior:
     * <ol>
     *   <li>Normalize path variable to lower case.</li>
     *   <li>Remove all {@link WordEntry} whose category equals the given name (case-insensitive).</li>
     *   <li>Remove the category from the explicit list.</li>
     * </ol>
     *
     * @param name category name (path variable)
     * @return
     * <ul>
     *   <li>204 NO_CONTENT if the category and/or associated words were removed</li>
     *   <li>404 NOT_FOUND with {@code {"error":"CATEGORY_NOT_FOUND"}} if neither the category nor
     *       any words under it existed</li>
     * </ul>
     */
    @DeleteMapping("/categories/{name}")
    public ResponseEntity<?> delete(@PathVariable String name) {
        String norm = name == null ? "" : name.trim().toLowerCase();

        // delete all words in the category
        List<WordEntry> toDelete = words.getAllWords().stream()
                .filter(e -> e.getCategory() != null && e.getCategory().equalsIgnoreCase(norm))
                .collect(Collectors.toList());
        for (WordEntry e : toDelete) {
            words.removeWordById(e.getId());
        }

        // remove from explicit category list
        boolean removed = categories.remove(norm);
        if (!removed && toDelete.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "CATEGORY_NOT_FOUND"));
        }
        return ResponseEntity.noContent().build();
    }
}
