package hac.backendex3.repositories;

import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;
import java.util.Objects;

/**
 * Data class representing a single score entry in the leaderboard.
 * <p>
 * Implements {@link Serializable} for persistence.
 * Equality is defined only by {@code nickname} (case-insensitive identity handled externally).
 */
public class ScoreEntry implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    /** Player nickname (stored in lowercase, treated as case-insensitive). */
    private String nickname;

    /** Score value for the player. */
    private int score;

    /** Timestamp of when the score was submitted or last updated. */
    private Instant submittedAt;

    /**
     * No-args constructor.
     * <p>
     * Required for serialization and frameworks.
     */
    @SuppressWarnings("unused")
    public ScoreEntry() {}

    /**
     * Constructs a score entry with all fields.
     *
     * @param nickname    player's nickname
     * @param score       score value
     * @param submittedAt submission/update timestamp
     */
    public ScoreEntry(String nickname, int score, Instant submittedAt) {
        this.nickname = nickname;
        this.score = score;
        this.submittedAt = submittedAt;
    }

    public String getNickname() { return nickname; }
    public void setNickname(String nickname) { this.nickname = nickname; }

    public int getScore() { return score; }

    /**
     * Setter for deserialization frameworks.
     *
     * @param score new score value
     */
    @SuppressWarnings("unused")
    public void setScore(int score) { this.score = score; }

    public Instant getSubmittedAt() { return submittedAt; }

    /**
     * Setter for deserialization frameworks.
     *
     * @param submittedAt timestamp of submission/update
     */
    @SuppressWarnings("unused")
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }

    /**
     * Equality is based only on {@code nickname}.
     *
     * @param o other object
     * @return true if nicknames are equal
     */
    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ScoreEntry that)) return false;
        return Objects.equals(nickname, that.nickname);
    }

    @Override
    public int hashCode() {
        return Objects.hash(nickname);
    }
}
