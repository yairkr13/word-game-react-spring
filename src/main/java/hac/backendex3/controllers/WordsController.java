package hac.backendex3.controllers;

import hac.backendex3.repositories.WordEntry;
import hac.backendex3.services.CategoryService;
import hac.backendex3.services.WordService;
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

    // ⬇️ שינוי כאן: במקום 404 נחזיר [] עם 200
    @GetMapping("/words")
    public ResponseEntity<?> listByCategory(@RequestParam String category) {
        List<WordEntry> all = wordService.getAllWords();
        List<Map<String, String>> items = all.stream()
                .filter(e -> category.equalsIgnoreCase(e.getCategory()))
                .map(e -> Map.of("word", e.getWord(), "hint", e.getHint()))
                .collect(Collectors.toList());

        // אם אין מילים – מחזירים מערך ריק (200), כדי שהפרונט לא יקבל 404
        return ResponseEntity.ok(items);
    }

    @GetMapping("/words/counts")
    public ResponseEntity<?> getCounts() {
        List<WordEntry> all = wordService.getAllWords();

        // קיבוץ לפי קטגוריה וספירה
        Map<String, Long> counts = all.stream()
                .collect(Collectors.groupingBy(
                        WordEntry::getCategory,
                        Collectors.counting()
                ));

        return ResponseEntity.ok(counts);
    }

    @PostMapping("/words")
    public ResponseEntity<?> addWord(@RequestBody WordEntry entry) {
        try {
            if (entry.getCategory() != null && !entry.getCategory().isBlank()) {
                categoryService.add(entry.getCategory());
            }
            wordService.addWord(entry);
            return ResponseEntity.status(HttpStatus.CREATED).build();
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "DUPLICATE_OR_INVALID"));
        }
    }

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