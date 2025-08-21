package hac.backendex3.services;

import hac.backendex3.repositories.ScoreEntry;
import hac.backendex3.repositories.ScoreRepository;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Business logic for leaderboard operations.
 */
@Service
public class ScoreService {

    private final ScoreRepository repo;

    public ScoreService(ScoreRepository repo) {
        this.repo = repo;
    }

    public void submit(@Valid @NotEmpty String nickname, @Min(0) int score) {
        ScoreEntry e = new ScoreEntry(nickname, score);
        e.setSubmittedAt(Instant.now().toEpochMilli());
        repo.add(e);
    }

    /** Returns scores sorted desc by score, then asc by time (earlier wins tie). */
    public List<ScoreEntry> top(int limit) {
        return repo.getAll().stream()
                .sorted(Comparator
                        .comparingInt(ScoreEntry::getScore).reversed()
                        .thenComparingLong(ScoreEntry::getSubmittedAt))
                .limit(Math.max(1, limit))
                .collect(Collectors.toList());
    }

    public List<ScoreEntry> all() {
        return repo.getAll();
    }

    public void clearAll() { repo.clearAll(); } // אופציונלי
}
