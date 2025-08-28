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

/**
 * REST controller for managing game scores (leaderboard).
 * <p>
 * Endpoints:
 * <ul>
 *   <li><b>GET</b>    {@code /api/scores?limit=N} — Returns the top N scores</li>
 *   <li><b>POST</b>   {@code /api/scores} — Submits a new score for a nickname</li>
 *   <li><b>DELETE</b> {@code /api/scores} — Clears all scores (for testing/admin use)</li>
 * </ul>
 */
@RestController
@RequestMapping("/api")
public class ScoresController {

    private final ScoreService scoreService;

    /**
     * Constructor with dependency injection.
     *
     * @param scoreService service providing score management logic
     */
    public ScoresController(ScoreService scoreService) {
        this.scoreService = scoreService;
    }

    /**
     * Retrieves the top N scores.
     *
     * @param limit maximum number of scores to return (default 10)
     * @return list of {@link ScoreEntry} objects sorted by score
     */
    @GetMapping("/scores")
    public List<ScoreEntry> getScores(
            @RequestParam(name = "limit", required = false, defaultValue = "10") int limit) {
        return scoreService.top(limit);
    }

    /**
     * Submits a score for a given nickname.
     * <p>
     * If the nickname already exists, the score will be updated only if the new score
     * is higher. Negative scores are allowed.
     *
     * @param body validated request containing nickname and score
     * @return 201 CREATED with response body containing:
     * <ul>
     *   <li>{@code nickname} — player's nickname</li>
     *   <li>{@code score} — final stored score</li>
     *   <li>{@code improved} — whether the score improved compared to previous</li>
     *   <li>{@code submittedAt} — timestamp of submission</li>
     * </ul>
     */
    @PostMapping("/scores")
    public ResponseEntity<Map<String, Object>> submit(@Valid @RequestBody SubmitScoreRequest body) {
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

    /**
     * Clears all scores.
     * <p>
     * Intended for testing or administrative use.
     *
     * @return 204 NO_CONTENT on success
     */
    @DeleteMapping("/scores")
    public ResponseEntity<Void> clearScores() {
        scoreService.clearAll();
        return ResponseEntity.noContent().build();
    }

    /**
     * DTO for score submission request.
     * Includes validation constraints for nickname.
     */
    public static class SubmitScoreRequest {
        @NotBlank
        @Size(min = 2, max = 20)
        @Pattern(regexp = "^[A-Za-z][A-Za-z0-9_]*$",
                message = "Nickname must start with a letter and contain only letters, digits or underscore")
        public String nickname;

        /** Score value to submit (negative values are allowed). */
        public int score;

        /** Default constructor for deserialization. */
        public SubmitScoreRequest() {}

        /**
         * Constructs a new submission request.
         *
         * @param nickname nickname of the player
         * @param score    score value (can be negative)
         */
        public SubmitScoreRequest(String nickname, int score) {
            this.nickname = nickname;
            this.score = score;
        }
    }
}
