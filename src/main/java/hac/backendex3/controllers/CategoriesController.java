package hac.backendex3.controllers;

import hac.backendex3.repositories.WordEntry;
import hac.backendex3.services.CategoryService;
import hac.backendex3.services.WordService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * REST controller for category management.
 * Endpoints:
 * - GET    /api/categories
 * - POST   /api/categories
 * - DELETE /api/categories/{name}
 */
@RestController
@RequestMapping("/api")
public class CategoriesController {

    private final CategoryService categories;
    private final WordService words;

    public CategoriesController(CategoryService categories, WordService words) {
        this.categories = categories;
        this.words = words;
    }

    /**
     * Returns the union of explicit categories and categories inferred from words.
     * Result is sorted and lower-cased.
     */
    @GetMapping("/categories")
    public ResponseEntity<List<String>> getAll() {
        Set<String> union = new HashSet<>(categories.getAll());
        for (WordEntry e : words.getAllWords()) {
            if (e.getCategory() != null && !e.getCategory().isBlank()) {
                union.add(e.getCategory().toLowerCase());
            }
        }
        return ResponseEntity.ok(union.stream().sorted().toList());
    }

    /**
     * Creates a new category.
     * Request body: {"name": "letters only, 2–20"}
     */
    @PostMapping("/categories")
    public ResponseEntity<?> create(@Valid @RequestBody CreateCategoryRequest body) {
        String name = body.name.trim().toLowerCase();
        boolean added = categories.addValidated(name);
        if (!added) {
            // Distinguish invalid vs. exists
            if (!categories.isValidName(name)) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "INVALID_CATEGORY_NAME"));
            }
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "CATEGORY_EXISTS"));
        }
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /**
     * Deletes a category and all words under it.
     * - Removes all WordEntry whose category equals the given name (case-insensitive).
     * - Removes the category from the explicit list.
     * - 204 if something was removed; 404 if neither existed.
     */
    @DeleteMapping("/categories/{name}")
    public ResponseEntity<?> delete(@PathVariable String name) {
        String norm = name == null ? "" : name.trim().toLowerCase();

        // delete all words in the category
        List<WordEntry> toDelete = words.getAllWords().stream()
                .filter(e -> e.getCategory() != null && e.getCategory().equalsIgnoreCase(norm))
                .toList();
        for (WordEntry e : toDelete) {
            words.removeWordById(e.getId());
        }

        boolean removed = categories.remove(norm);
        if (!removed && toDelete.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "CATEGORY_NOT_FOUND"));
        }
        return ResponseEntity.noContent().build();
    }

    /** DTO for POST /categories with Bean Validation. */
    public static class CreateCategoryRequest {
        @Size(min = 2, max = 20)
        @Pattern(regexp = "^[a-z]+$", message = "letters a-z only")
        public String name;

        public CreateCategoryRequest() { }
    }
}
