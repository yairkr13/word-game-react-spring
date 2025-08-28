package hac.backendex3.controllers;

import hac.backendex3.repositories.WordEntry;
import hac.backendex3.services.CategoryService;
import hac.backendex3.services.WordService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

/**
 * REST controller for managing words and categories in the game.
 * Endpoints:
 *  - GET    /api/words/random?category=X
 *  - GET    /api/words?category=X
 *  - GET    /api/words/counts
 *  - POST   /api/words
 *  - DELETE /api/words/{category}/{word}
 */
@RestController
@RequestMapping("/api")
public class WordsController {

    private final WordService wordService;
    private final CategoryService categoryService;

    @Autowired
    public WordsController(WordService wordService, CategoryService categoryService) {
        this.wordService = wordService;
        this.categoryService = categoryService;
    }

    /** Returns a random word entry from a given category (case-insensitive). */
    @GetMapping("/words/random")
    public ResponseEntity<?> random(@RequestParam String category) {
        String norm = normalizeCategory(category);
        WordEntry w = wordService.getRandomWordByCategory(norm);
        if (w == null) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "NO_WORDS_IN_CATEGORY"));
        }
        return ResponseEntity.ok(Map.of(
                "category", w.getCategory(),
                "word", Optional.ofNullable(w.getWord()).orElse("").toUpperCase(Locale.ROOT),
                "hint", w.getHint()
        ));
    }

    /** Lists all words (and their hints) for a category (case-insensitive). */
    @GetMapping("/words")
    public ResponseEntity<List<Map<String, String>>> listByCategory(@RequestParam String category) {
        String norm = normalizeCategory(category);
        List<Map<String, String>> items = wordService.getAllWords().stream()
                .filter(e -> norm.equalsIgnoreCase(e.getCategory()))
                .map(e -> Map.of(
                        "word", Optional.ofNullable(e.getWord()).orElse(""),
                        "hint", Optional.ofNullable(e.getHint()).orElse("")
                ))
                .toList(); // Java 16+
        return ResponseEntity.ok(items);
    }

    /** Returns {category -> count}. */
    @GetMapping("/words/counts")
    public ResponseEntity<Map<String, Long>> getCounts() {
        Map<String, Long> counts = wordService.getAllWords().stream()
                .collect(Collectors.groupingBy(
                        e -> Optional.ofNullable(e.getCategory()).orElse(""),
                        Collectors.counting()
                ));
        return ResponseEntity.ok(counts);
    }

    /**
     * Adds a new word.
     * Rules:
     *  - hint must not be blank
     *  - category required (will be added to category list if valid)
     *  - duplicate (same category+word) rejected
     */
    @PostMapping("/words")
    public ResponseEntity<?> addWord(@Valid @RequestBody WordEntry entry) {
        // Quick input guards for null/blank hint
        if (entry.getHint() == null || entry.getHint().isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "HINT_REQUIRED"));
        }

        // Normalize inputs (category lower, word upper) before persisting
        if (entry.getCategory() != null) {
            entry.setCategory(normalizeCategory(entry.getCategory()));
        }
        if (entry.getWord() != null) {
            entry.setWord(entry.getWord().trim().toUpperCase(Locale.ROOT));
        }

        // Ensure category exists (validated) in categories service
        if (entry.getCategory() != null && !entry.getCategory().isBlank()) {
            boolean okCat = categoryService.addValidated(entry.getCategory());
            // if invalid category by service policy
            if (!okCat && !categoryService.isValidName(entry.getCategory())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "INVALID_CATEGORY_NAME"));
            }
        }

        boolean ok = wordService.addWord(entry);
        if (!ok) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "DUPLICATE_OR_INVALID"));
        }
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    /** Deletes a word by {category,word}. */
    @DeleteMapping("/words/{category}/{word}")
    public ResponseEntity<?> deleteByCategoryAndWord(@PathVariable String category,
                                                     @PathVariable String word) {
        String normCat = normalizeCategory(category);
        String normWord = word == null ? "" : word.trim();

        Optional<WordEntry> match = wordService.getAllWords().stream()
                .filter(e -> normCat.equalsIgnoreCase(e.getCategory())
                        && normWord.equalsIgnoreCase(e.getWord()))
                .findFirst();

        if (match.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "WORD_NOT_FOUND"));
        }

        boolean removed = wordService.removeWordById(match.get().getId());
        if (!removed) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "WORD_NOT_FOUND"));
        }
        return ResponseEntity.noContent().build();
    }

    private static String normalizeCategory(String s) {
        return s == null ? "" : s.trim().toLowerCase(Locale.ROOT);
    }
}
