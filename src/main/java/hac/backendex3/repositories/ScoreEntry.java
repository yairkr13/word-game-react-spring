package hac.backendex3.repositories;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotEmpty;
import java.io.Serializable;
import java.time.Instant;
import java.util.UUID;

/**
 * A leaderboard entry for the game.
 * Serializable to allow ObjectStreams persistence (scores.ser).
 */
public class ScoreEntry implements Serializable {

    private String id;

    @NotEmpty
    private String nickname;

    @Min(0)
    private int score;

    /** Epoch millis of submission time. */
    private long submittedAt;

    public ScoreEntry() {
        this.id = UUID.randomUUID().toString();
        this.submittedAt = Instant.now().toEpochMilli();
    }

    public ScoreEntry(String nickname, int score) {
        this();
        this.nickname = nickname;
        this.score = score;
    }

    // getters/setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public long getSubmittedAt() { return submittedAt; }
    public void setSubmittedAt(long submittedAt) { this.submittedAt = submittedAt; }
}
