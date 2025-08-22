package hac.backendex3.repositories;

import java.io.Serial;
import java.io.Serializable;
import java.time.Instant;
import java.util.Objects;

public class ScoreEntry implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    private String nickname;      // נשמר lowercase (case-insensitive)
    private int score;            // ניקוד
    private Instant submittedAt;  // מועד עדכון השיא

    /** No-args ctor kept for serialization/frameworks */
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

    /** Setter kept for deserialization */
    @SuppressWarnings("unused")
    public void setScore(int score) { this.score = score; }

    public Instant getSubmittedAt() { return submittedAt; }

    /** Setter kept for deserialization */
    @SuppressWarnings("unused")
    public void setSubmittedAt(Instant submittedAt) { this.submittedAt = submittedAt; }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof ScoreEntry that)) return false; // pattern variable
        return Objects.equals(nickname, that.nickname);
    }

    @Override
    public int hashCode() {
        return Objects.hash(nickname);
    }
}
