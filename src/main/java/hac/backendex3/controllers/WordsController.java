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
 * <p>
 * Endpoints:
 * <ul>
 *   <li><b>GET</b>    {@code /api/words/random?category=X} — Returns a random word in a given category</li>
 *   <li><b>GET</b>    {@code /api/words?category=X} — Lists all words+hint for the category</li>
 *   <li><b>GET</b>    {@code /api/words/counts} — Returns category → word-count map</li>
 *   <li><b>POST</b>   {@code /api/words} — Adds a new word (requires hint and category)</li>
 *   <li><b>DELETE</b> {@code /api/words/{category}/{word}} — Deletes a word by category and word</li>
 * </ul>
 */
@RestController
@RequestMapping("/api")
public class WordsController {

    private final WordService wordService;
    private final CategoryService categoryService;

    /**
     * Constructs the controller with required services.
     *
     * @param wordService     word management service
     * @param categoryService category management service
     */
    @Autowired
    public WordsController(WordService wordService, CategoryService categoryService) {
        this.wordService = wordService;
        this.categoryService = categoryService;
    }

    /**
     * Returns a random word entry from a given category.
     *
     * @param category category to select from
     * @return 200 OK with map {category, word, hint} if found,
     *         or 404 NOT_FOUND with {"error":"NO_WORDS_IN_CATEGORY"} if empty
     */
    @GetMapping("/words/random")
    public ResponseEntity<?> random(@RequestParam String category) {
        WordEntry w = wordService.getRandomWordByCategory(category);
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

    /**
     * Lists all words (and their hints) belonging to a category.
     *
     * @param category category name
     * @return 200 OK with array of {word, hint} maps (empty if none)
     */
    @GetMapping("/words")
    public ResponseEntity<List<Map<String, String>>> listByCategory(@RequestParam String category) {
        List<WordEntry> all = wordService.getAllWords();
        List<Map<String, String>> items = all.stream()
                .filter(e -> category.equalsIgnoreCase(e.getCategory()))
                .map(e -> Map.of("word", e.getWord(), "hint", e.getHint()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(items);
    }

    /**
     * Returns the number of words per category.
     *
     * @return 200 OK with a map {category → count}
     */
    @GetMapping("/words/counts")
    public ResponseEntity<Map<String, Long>> getCounts() {
        List<WordEntry> all = wordService.getAllWords();
        Map<String, Long> counts = all.stream()
                .collect(Collectors.groupingBy(WordEntry::getCategory, Collectors.counting()));
        return ResponseEntity.ok(counts);
    }

    /**
     * Adds a new word to the repository.
     * <p>
     * Rules:
     * <ul>
     *   <li>{@code hint} must not be blank</li>
     *   <li>{@code category} is required (will be added to categories list)</li>
     *   <li>Duplicate words (same category+word) are rejected</li>
     * </ul>
     *
     * @param entry the {@link WordEntry} to add
     * @return
     * <ul>
     *   <li>201 CREATED if successfully added</li>
     *   <li>400 BAD_REQUEST if missing hint</li>
     *   <li>409 CONFLICT if duplicate/invalid</li>
     * </ul>
     */
    @PostMapping("/words")
    public ResponseEntity<?> addWord(@Valid @RequestBody WordEntry entry) {
        try {
            if (entry.getHint() == null || entry.getHint().isBlank()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "HINT_REQUIRED"));
            }

            if (entry.getCategory() != null && !entry.getCategory().isBlank()) {
                categoryService.add(entry.getCategory());
            }
            boolean ok = wordService.addWord(entry);
            if (!ok) {
                return ResponseEntity.status(HttpStatus.CONFLICT)
                        .body(Map.of("error", "DUPLICATE_OR_INVALID"));
            }
            return ResponseEntity.status(HttpStatus.CREATED).build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "DUPLICATE_OR_INVALID"));
        }
    }

    /**
     * Deletes a word by category and word value.
     *
     * @param category category name
     * @param word     word value
     * @return
     * <ul>
     *   <li>204 NO_CONTENT if successfully deleted</li>
     *   <li>404 NOT_FOUND with {"error":"WORD_NOT_FOUND"} if no such word</li>
     * </ul>
     */
    @DeleteMapping("/words/{category}/{word}")
    public ResponseEntity<?> deleteByCategoryAndWord(@PathVariable String category,
                                                     @PathVariable String word) {
        Optional<WordEntry> match = wordService.getAllWords().stream()
                .filter(e -> category.equalsIgnoreCase(e.getCategory())
                        && word.equalsIgnoreCase(e.getWord()))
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
}
