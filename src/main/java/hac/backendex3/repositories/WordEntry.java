package hac.backendex3.repositories;

import jakarta.validation.constraints.NotBlank;
import java.util.Objects;
import java.util.UUID;

public class WordEntry {
    private String id;

    @NotBlank
    private String category;

    @NotBlank
    private String word;

    private String hint;

    public WordEntry() {}

    public WordEntry(String category, String word, String hint) {
        this.id = UUID.randomUUID().toString();
        this.category = category;
        this.word = word;
        this.hint = hint;
    }

    // getters/setters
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
        if (!(o instanceof WordEntry)) return false;
        WordEntry that = (WordEntry) o;
        return Objects.equals(id, that.id);
    }
    @Override public int hashCode() { return Objects.hash(id); }
}
