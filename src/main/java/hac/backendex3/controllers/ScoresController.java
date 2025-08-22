package hac.backendex3.controllers;

import hac.backendex3.repositories.ScoreEntry;
import hac.backendex3.services.ScoreService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/api")
public class ScoresController {

    private final ScoreService scoreService;

    public ScoresController(ScoreService scoreService) {
        this.scoreService = scoreService;
    }

    // GET /api/scores?limit=10  → Top N
    @GetMapping("/scores")
    public List<ScoreEntry> getScores(
            @RequestParam(name = "limit", required = false, defaultValue = "10") int limit) {
        return scoreService.top(limit);
    }

    // POST /api/scores  { nickname, score }
    @PostMapping("/scores")
    public ResponseEntity<Map<String, Object>> submit(@Valid @RequestBody SubmitScoreRequest body) {
        // ניקוד שלילי מותר — לא מקלמפים
        int finalScore = body.score;

        Optional<ScoreEntry> before = scoreService.all().stream()
                .filter(s -> s.getNickname().equalsIgnoreCase(body.nickname))
                .findFirst();

        ScoreEntry after = scoreService.submit(body.nickname, finalScore);
        boolean improved = before.map(s -> after.getScore() > s.getScore()).orElse(true);

        Map<String, Object> resp = new LinkedHashMap<>();
        resp.put("nickname", after.getNickname());
        resp.put("score", after.getScore());
        resp.put("improved", improved);
        resp.put("submittedAt", after.getSubmittedAt().toString());
        return ResponseEntity.status(HttpStatus.CREATED).body(resp);
    }

    // DELETE /api/scores → איפוס (נוח לבדיקות)
    @DeleteMapping("/scores")
    public ResponseEntity<Void> clearScores() {
        scoreService.clearAll();
        return ResponseEntity.noContent().build();
    }

    // ===== DTO + ולידציות קלט =====
    public static class SubmitScoreRequest {
        @NotBlank
        @Size(min = 2, max = 20)
        @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_]*$",
                message = "Nickname must start with a letter and contain only letters, digits or underscore")
        public String nickname;

        // מאפשרים ניקוד שלילי — בלי @Min(0)
        public int score;

        public SubmitScoreRequest() {}
        public SubmitScoreRequest(String nickname, int score) {
            this.nickname = nickname;
            this.score = score;
        }
    }
}
