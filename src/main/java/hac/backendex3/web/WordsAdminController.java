// src/main/java/hac/backendex3/web/WordsAdminController.java
package hac.backendex3.web;

import hac.backendex3.dto.WordDTO;
import hac.backendex3.repo.InMemoryStore;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/words")
public class WordsAdminController {

    private final InMemoryStore store;

    public WordsAdminController(InMemoryStore store) {
        this.store = store;
    }

    // GET /api/words?category=animals -> [{ "word":"DOG", "hint":"..." }, ...]
    // שימוש ב-params כדי לא להתנגש עם מיפויים אחרים על /api/words ללא פרמטרים
    @GetMapping(params = "category")
    public ResponseEntity<?> listByCategory(@RequestParam String category) {
        String cat = norm(category);
        return store.listByCategory(cat)
                .<ResponseEntity<?>>map(list -> ResponseEntity.ok(
                        list.stream()
                                .map(w -> new WordDTO(w.getWord().toUpperCase(), w.getHint()))
                                .toList()
                ))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "Category not found")));
    }

    // GET /api/words/random?category=animals -> { "word":"DOG", "hint":"..." }
    @GetMapping("/random")
    public ResponseEntity<?> random(@RequestParam String category) {
        String cat = norm(category);
        return store.randomByCategory(cat)
                .<ResponseEntity<?>>map(w -> ResponseEntity.ok(
                        new WordDTO(w.getWord().toUpperCase(), w.getHint())
                ))
                .orElseGet(() -> ResponseEntity.status(HttpStatus.NOT_FOUND)
                        .body(Map.of("error", "NO_WORDS_IN_CATEGORY")));
    }

    // POST /api/words
    // body: { "category": "animals", "word": "dog", "hint": "barks" }
    @PostMapping
    public ResponseEntity<?> add(@RequestBody Map<String, String> body) {
        String category = body == null ? null : norm(body.get("category"));
        String word     = body == null ? null : norm(body.get("word"));
        String hint     = body == null ? null : (body.get("hint") == null ? null : body.get("hint").trim());

        if (category == null || word == null || hint == null || hint.isBlank()) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "category, word and hint are required"));
        }
        if (word.length() < 2 || word.length() > 20 || !word.matches("^[a-zA-Z]+$")) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Invalid word. Use 2–20 letters A–Z."));
        }

        boolean ok = store.addWord(category, word, hint);
        if (ok) return ResponseEntity.status(HttpStatus.CREATED).build();

        // אין לנו אבחנה ב-InMemoryStore בין 'לא קיימת קטגוריה' לבין 'כפילות' או 'קלט לא תקין'
        // לכן נחזיר 400 עם הודעה כללית
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", "Invalid data or duplicate word in category"));
    }

    // DELETE /api/words/{category}/{word}
    @DeleteMapping("/{category}/{word}")
    public ResponseEntity<?> delete(@PathVariable String category, @PathVariable String word) {
        String cat = norm(category);
        String w   = norm(word);
        boolean existed = store.removeWord(cat, w);
        return existed ? ResponseEntity.noContent().build()
                : ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Word not found"));
    }

    private static String norm(String s) {
        return s == null ? null : s.trim().toLowerCase();
    }
}
