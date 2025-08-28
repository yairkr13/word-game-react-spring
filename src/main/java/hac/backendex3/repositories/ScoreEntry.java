package hac.backendex3.repositories;

import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;
import java.util.Objects;

/**
 * Data class representing a single leaderboard row.
 * Serializable for file-based persistence.
 */
public class ScoreEntry implements Serializable {
    @Serial private static final long serialVersionUID = 1L;

    /** Nickname (identity key, stored lowercase in the service). */
    private String nickname;

    /** Best score for this nickname (can be negative). */
    private int score;

    /** When this score was set/updated. */
    private Instant submittedAt;

    /** No-args ctor for (de)serialization frameworks. */
    @SuppressWarnings("unused")
    public ScoreEntry() {}


    public ScoreEntry(String nickname, int score, Instant submittedAt) {
        this.nickname = nickname;
        this.score = score;
        this.submittedAt = submittedAt;
    }

    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }

    public int getScore() { return score; }
    public void setScore(int score) { this.score = score; }

    public Instant getSubmittedAt() { return submittedAt; }

    @SuppressWarnings("unused")
    public void setSubmittedAt(Instant submittedAt) {
        this.submittedAt = submittedAt;
    }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ScoreEntry that)) return false;
        return Objects.equals(nickname, that.nickname);
    }
    @Override public int hashCode() { return Objects.hash(nickname); }
}
