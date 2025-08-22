package hac.backendex3.tools;

import hac.backendex3.repositories.WordEntry;

import java.io.FileOutputStream;
import java.io.ObjectOutputStream;
import java.util.*;

/**
 * Simple program to initialize words.ser with some categories & words.
 */
public class WordInit {
    private static final String WORDS_FILE = "words.ser";

    public static void main(String[] args) {
        try {
            Map<String, List<WordEntry>> data = new LinkedHashMap<>();

            data.put("animals", Arrays.asList(
                    new WordEntry("animals", "CAT", "Small feline"),
                    new WordEntry("animals", "DOG", "Best friend"),
                    new WordEntry("animals", "LION", "King of the jungle"),
                    new WordEntry("animals", "ZEBRA", "Striped animal")
            ));

            data.put("fruits", Arrays.asList(
                    new WordEntry("fruits", "APPLE", "Keeps the doctor away"),
                    new WordEntry("fruits", "BANANA", "Yellow and curved"),
                    new WordEntry("fruits", "MANGO", "Tropical and sweet")
            ));

            data.put("names", Arrays.asList(
                    new WordEntry("names", "DANA", "Female name"),
                    new WordEntry("names", "ADAM", "Biblical name"),
                    new WordEntry("names", "YAIR", "Israeli name")
            ));

            try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(WORDS_FILE))) {
                oos.writeObject(data);
            }

            int total = data.values().stream().mapToInt(List::size).sum();
            System.out.println("Initialized " + WORDS_FILE + " with " + total + " words.");
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
