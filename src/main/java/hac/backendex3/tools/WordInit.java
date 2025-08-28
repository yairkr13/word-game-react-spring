package hac.backendex3.tools;

import hac.backendex3.repositories.WordEntry;

import java.io.File;
import java.io.FileOutputStream;
import java.io.ObjectOutputStream;
import java.util.*;

/**
 * Utility program for initializing the words data file.
 * <p>
 * Creates {@code words.ser} with a set of predefined categories and sample words.
 * This is mainly intended for development/demo purposes to ensure that the
 * application starts with some usable data.
 * <p>
 * Output file: {@code src/main/java/hac/backendex3/tools/words.ser}
 */
public class WordInit {

    /** Path to the serialized store file. */
    private static final String STORE_FILE = "src/main/java/hac/backendex3/tools/words.ser";

    /**
     * Entry point for the initializer program.
     * <p>
     * Behavior:
     * <ul>
     *   <li>Builds a {@code Map<String, List<WordEntry>>} with categories and words</li>
     *   <li>Ensures parent directories exist</li>
     *   <li>Serializes the map into {@link #STORE_FILE}</li>
     *   <li>Prints success or error messages to stdout/stderr</li>
     * </ul>
     *
     * @param args CLI arguments (not used)
     */
    public static void main(String[] args) {
        try {
            // Prepare sample data (>= 10 words total)
            Map<String, List<WordEntry>> data = new LinkedHashMap<>();

            data.put("animals", Arrays.asList(
                    new WordEntry("animals", "CAT",   "Small feline"),
                    new WordEntry("animals", "DOG",   "Best friend"),
                    new WordEntry("animals", "LION",  "King of the jungle"),
                    new WordEntry("animals", "ZEBRA", "Striped animal")
            ));

            data.put("fruits", Arrays.asList(
                    new WordEntry("fruits", "APPLE",  "Keeps the doctor away"),
                    new WordEntry("fruits", "BANANA", "Yellow and curved"),
                    new WordEntry("fruits", "MANGO",  "Tropical and sweet")
            ));

            data.put("names", Arrays.asList(
                    new WordEntry("names", "DANA", "Female name"),
                    new WordEntry("names", "ORYAH", "Female name with light"),
                    new WordEntry("names", "YAIR", "Israeli name")
            ));

            // Ensure directory exists
            File outFile = new File(STORE_FILE);
            File parent = outFile.getParentFile();
            if (parent != null && !parent.exists()) {
                //noinspection ResultOfMethodCallIgnored
                parent.mkdirs();
            }

            // Write serialized data
            try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(outFile))) {
                oos.writeObject(data);
            }

            int total = data.values().stream().mapToInt(List::size).sum();
            System.out.println("Initialized " + outFile.getPath() + " with " + total + " words.");
        } catch (Exception e) {
            e.printStackTrace();
            System.err.println("Failed to initialize words file at: " + STORE_FILE);
        }
    }
}
