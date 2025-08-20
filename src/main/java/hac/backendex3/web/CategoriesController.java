package hac.backendex3.web;

import hac.backendex3.repo.InMemoryStore;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/categories")
public class CategoriesController {

    private final InMemoryStore store;

    public CategoriesController(InMemoryStore store) {
        this.store = store;
    }

    // GET /api/categories -> ["animals","names",...]
    @GetMapping
    public List<String> getAll() {
        return store.categories();
    }

    // POST /api/categories { "name": "animals" }
    @PostMapping
    public ResponseEntity<?> create(@RequestBody Map<String, String> body) {
        String name = body == null ? null : body.get("name");
        boolean ok = store.addCategory(name);
        if (!ok) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "Invalid or duplicate category. Use 2–20 letters A–Z."));
        }
        return ResponseEntity.status(HttpStatus.CREATED).build();
    }

    // DELETE /api/categories/{name}
    @DeleteMapping("/{name}")
    public ResponseEntity<?> delete(@PathVariable String name) {
        boolean existed = store.removeCategory(name);
        return existed ? ResponseEntity.noContent().build()
                : ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of("error", "Category not found"));
    }
}
