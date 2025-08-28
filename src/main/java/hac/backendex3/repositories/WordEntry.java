package hac.backendex3.repositories;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;
import java.io.Serial;

/**
 * Entity representing a word entry used in the game.
 * <p>
 * Each word belongs to a category, has a textual hint, and a unique identifier.
 * Implements {@link Serializable} so it can be persisted by repositories.
 */
public class WordEntry implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    /** Unique identifier for this word entry (UUID string). */
    private String id;

    /**
     * Category of the word.
     * <ul>
     *   <li>Must not be blank</li>
     *   <li>Length: 2–20</li>
     *   <li>Only English letters (A–Z)</li>
     * </ul>
     */
    @NotBlank
    @Size(min = 2, max = 20)
    @Pattern(regexp = "^[A-Za-z]+$", message = "Category must contain only letters A–Z")
    private String category;

    /**
     * The word itself.
     * <ul>
     *   <li>Must not be blank</li>
     *   <li>Length: 2–20</li>
     *   <li>Only English letters (A–Z)</li>
     * </ul>
     */
    @NotBlank
    @Size(min = 2, max = 20)
    @Pattern(regexp = "^[A-Za-z]+$", message = "Word must contain only letters A–Z")
    private String word;

    /** Hint text associated with the word. Must not be blank. */
    @NotBlank
    private String hint;

    /**
     * Default constructor.
     * <p>
     * Initializes {@code id} with a new random UUID.
     */
    public WordEntry() {
        this.id = UUID.randomUUID().toString();
    }

    /**
     * Constructs a word entry with provided values.
     * <p>
     * A new random UUID is generated as the identifier.
     *
     * @param category category name
     * @param word     the word
     * @param hint     the hint text
     */
    public WordEntry(String category, String word, String hint) {
        this.id = UUID.randomUUID().toString();
        this.category = category;
        this.word = word;
        this.hint = hint;
    }

    /** @return unique identifier (UUID string) */
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    /** @return category string */
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    /** @return the word string */
    public String getWord() { return word; }
    public void setWord(String word) { this.word = word; }

    /** @return hint text */
    public String getHint() { return hint; }
    public void setHint(String hint) { this.hint = hint; }

    /**
     * Equality is defined based only on {@code id}.
     *
     * @param o other object
     * @return true if the same UUID, false otherwise
     */
    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof WordEntry that)) return false;
        return Objects.equals(id, that.id);
    }

    /** @return hash code based on {@code id} */
    @Override public int hashCode() { return Objects.hash(id); }
}
