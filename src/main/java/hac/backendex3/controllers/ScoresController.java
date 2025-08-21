// src/main/java/hac/backendex3/controllers/ScoresController.java
package hac.backendex3.controllers;

import hac.backendex3.repositories.ScoreEntry;
import hac.backendex3.services.ScoreService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

/**
 * REST controller for the leaderboard (scores).
 * Endpoints:
 *  - POST /api/scores      : submit a new score
 *  - GET  /api/scores      : list top-N scores (default N=10)
 *  - DELETE /api/scores    : clear all scores (reset)
 */
@RestController
@RequestMapping("/api")
public class ScoresController {

    private final ScoreService svc;

    public ScoresController(ScoreService svc) {
        this.svc = svc;
    }

    /** Submit a score. Body: { "nickname": "...", "score": 123 } */
    @PostMapping("/scores")
    public ResponseEntity<?> submitScore(@RequestBody Map<String, Object> body) {
        try {
            String nickname = Objects.toString(body.get("nickname"), "").trim();
            Integer score = (body.get("score") instanceof Number)
                    ? ((Number) body.get("score")).intValue()
                    : null;

            if (nickname.isEmpty() || score == null || score < 0) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                        .body(Map.of("error", "INVALID_INPUT"));
            }

            svc.submit(nickname, score);
            return ResponseEntity.status(HttpStatus.CREATED).build();
        } catch (Exception ex) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "INVALID_INPUT"));
        }
    }

    /** Get top-N scores, sorted desc by score (tie -> earlier wins). */
    @GetMapping("/scores")
    public ResponseEntity<List<Map<String, Object>>> topScores(
            @RequestParam(name = "limit", required = false, defaultValue = "10") int limit) {

        List<Map<String, Object>> out = new ArrayList<>();
        for (ScoreEntry e : svc.top(limit)) {
            out.add(Map.of(
                    "nickname", e.getNickname(),
                    "score", e.getScore(),
                    "submittedAt", e.getSubmittedAt()
            ));
        }
        return ResponseEntity.ok(out);
    }

    /** Reset leaderboard (delete all scores from scores.ser). */
    @DeleteMapping("/scores")
    public ResponseEntity<Map<String, String>> resetScores() {
        svc.clearAll();
        return ResponseEntity.ok(Map.of("status", "scores reset"));
    }
}
