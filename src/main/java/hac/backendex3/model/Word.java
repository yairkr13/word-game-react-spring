package hac.backendex3.model;

public class Word {
    private final String category;
    private final String word;
    private final String hint;

    public Word(String category, String word, String hint) {
        this.category = category;
        this.word = word;
        this.hint = hint;
    }

    public String getCategory() { return category; }
    public String getWord()     { return word; }
    public String getHint()     { return hint; }
}
