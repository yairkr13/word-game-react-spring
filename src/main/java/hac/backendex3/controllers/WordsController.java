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

    // ============ Words only ============

    /** Random word by category; 404 if none */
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

    /** List words (word,hint) by category; returns [] when empty */
    @GetMapping("/words")
    public ResponseEntity<List<Map<String, String>>> listByCategory(@RequestParam String category) {
        List<WordEntry> all = wordService.getAllWords();
        List<Map<String, String>> items = all.stream()
                .filter(e -> category.equalsIgnoreCase(e.getCategory()))
                .map(e -> Map.of("word", e.getWord(), "hint", e.getHint()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(items);
    }

    /** Map: category -> count */
    @GetMapping("/words/counts")
    public ResponseEntity<Map<String, Long>> getCounts() {
        List<WordEntry> all = wordService.getAllWords();
        Map<String, Long> counts = all.stream()
                .collect(Collectors.groupingBy(WordEntry::getCategory, Collectors.counting()));
        return ResponseEntity.ok(counts);
    }

    /** Add word; returns 201 or 409 */
    @PostMapping("/words")
    public ResponseEntity<?> addWord(@Valid @RequestBody WordEntry entry) {
        try {
            // ✅ חדש: אם אין hint -> 400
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

    /** Delete word by category+word; 204 or 404 */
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
