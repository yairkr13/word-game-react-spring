package hac.backendex3.repositories;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;
import java.io.Serial;

public class WordEntry implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    private String id;

    @NotBlank
    @Size(min = 2, max = 20)
    @Pattern(regexp = "^[A-Za-z]+$", message = "Category must contain only letters A–Z")
    private String category;

    @NotBlank
    @Size(min = 2, max = 20)
    @Pattern(regexp = "^[A-Za-z]+$", message = "Word must contain only letters A–Z")
    private String word;

    @NotBlank
    private String hint;

    public WordEntry() {
        this.id = UUID.randomUUID().toString();
    }

    public WordEntry(String category, String word, String hint) {
        this.id = UUID.randomUUID().toString();
        this.category = category;
        this.word = word;
        this.hint = hint;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getWord() { return word; }
    public void setWord(String word) { this.word = word; }

    public String getHint() { return hint; }
    public void setHint(String hint) { this.hint = hint; }

    @Override public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof WordEntry that)) return false;
        return Objects.equals(id, that.id);
    }

    @Override public int hashCode() { return Objects.hash(id); }
}
