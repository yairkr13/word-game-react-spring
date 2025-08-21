package hac.backendex3.controllers;

import hac.backendex3.repositories.WordEntry;
import hac.backendex3.services.CategoryService;
import hac.backendex3.services.WordService;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * Explicit categories management:
 *  - GET    /api/categories
 *  - POST   /api/categories        { "name": "animals" }
 *  - DELETE /api/categories/{name} // also deletes all words in that category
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

    @GetMapping("/categories")
    public ResponseEntity<List<String>> getAll() {
        // איחוד: קטגוריות מפורשות + כאלה שמופיעות כבר במילים
        Set<String> union = new HashSet<>(categories.getAll());
        for (WordEntry e : words.getAllWords()) {
            if (e.getCategory() != null && !e.getCategory().isBlank())
                union.add(e.getCategory().toLowerCase());
        }
        List<String> out = union.stream().sorted().toList();
        return ResponseEntity.ok(out);
    }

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

    @DeleteMapping("/categories/{name}")
    public ResponseEntity<?> delete(@PathVariable String name) {
        String norm = name == null ? "" : name.trim().toLowerCase();

        // מוחקים את כל המילים בקטגוריה
        List<WordEntry> toDelete = words.getAllWords().stream()
                .filter(e -> e.getCategory() != null && e.getCategory().equalsIgnoreCase(norm))
                .collect(Collectors.toList());
        for (WordEntry e : toDelete) {
            words.removeWordById(e.getId());
        }

        // מסירים גם מהרשימה המפורשת
        boolean removed = categories.remove(norm);
        if (!removed && toDelete.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "CATEGORY_NOT_FOUND"));
        }
        return ResponseEntity.noContent().build();
    }
}
