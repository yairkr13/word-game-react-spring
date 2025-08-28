package hac.backendex3.repositories;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.io.Serializable;
import java.util.Locale;
import java.util.Objects;
import java.util.UUID;
import java.io.Serial;

/**
 * Entity representing a word entry used in the game.
 */
public class WordEntry implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    /** Unique identifier for this word entry (UUID string). */
    private String id;

    /** Category: 2–20 letters (A–Z). */
    @NotBlank
    @Size(min = 2, max = 20)
    @Pattern(regexp = "^[A-Za-z]+$", message = "Category must contain only letters A–Z")
    private String category;

    /** Word: 2–20 letters (A–Z). */
    @NotBlank
    @Size(min = 2, max = 20)
    @Pattern(regexp = "^[A-Za-z]+$", message = "Word must contain only letters A–Z")
    private String word;

    /** Hint text associated with the word. Must not be blank. */
    @NotBlank
    private String hint;

    /** No-args constructor required for deserialization. */
    @SuppressWarnings("unused")
    public WordEntry() {
        this.id = UUID.randomUUID().toString();
    }

    /** Full constructor – assigns new UUID. */
    public WordEntry(String category, String word, String hint) {
        this.id = UUID.randomUUID().toString();
        setCategory(category);
        setWord(word);
        this.hint = hint;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCategory() { return category; }
    /** Normalize category to lower-case trimmed for consistency. */
    public void setCategory(String category) {
        this.category = category == null ? null : category.trim().toLowerCase(Locale.ROOT);
    }

    public String getWord() { return word; }
    /** Normalize word to upper-case trimmed for consistency. */
    public void setWord(String word) {
        this.word = word == null ? null : word.trim().toUpperCase(Locale.ROOT);
    }

    public String getHint() { return hint; }

    /**
     * Setter required for JSON/file deserialization (used by Jackson/ObjectInputStream).
     */
    @SuppressWarnings("unused")
    public void setHint(String hint) {
        this.hint = hint;
    }


    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof WordEntry that)) return false;
        return Objects.equals(id, that.id);
    }
    @Override public int hashCode() { return Objects.hash(id); }
}
