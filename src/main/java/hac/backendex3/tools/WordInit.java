package hac.backendex3.tools;

import hac.backendex3.repositories.WordEntry;
import hac.backendex3.util.FileIO;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.io.File;
import java.io.Serializable;
import java.util.*;

/**
 * Utility program for initializing the words data file.
 * <p>
 * Creates {@code words.ser} with a set of predefined categories and sample words.
 * Run this once to bootstrap the application with initial data.
 * Output file: {@code words.ser} (project root)
 * Requirement: keep this class in a separate package and runnable via main().
 */
public class WordInit {

    /** Path to the serialized store file (root of project). */
    private static final String STORE_FILE = "words.ser";
    private static final Logger logger = LoggerFactory.getLogger(WordInit.class);

    /**
     * Entry point for the initializer program.
     * Builds a Map<String, List<WordEntry>> and serializes it to {@link #STORE_FILE}.
     */
    public static void main(String[] args) {
        // Prepare sample data (>= 10 words total)
        Map<String, List<WordEntry>> data = new LinkedHashMap<>();

        data.put("animals", Arrays.asList(
                new WordEntry("animals", "CAT",    "Small feline"),
                new WordEntry("animals", "DOG",    "Best friend"),
                new WordEntry("animals", "LION",   "King of the jungle"),
                new WordEntry("animals", "ZEBRA",  "Striped animal")
        ));

        data.put("fruits", Arrays.asList(
                new WordEntry("fruits", "APPLE",   "Keeps the doctor away"),
                new WordEntry("fruits", "BANANA",  "Yellow and curved"),
                new WordEntry("fruits", "MANGO",   "Tropical and sweet")
        ));

        data.put("names", Arrays.asList(
                new WordEntry("names", "DANA",     "Female name"),
                new WordEntry("names", "ORYAH",    "Female name with light"),
                new WordEntry("names", "YAIR",     "Israeli name")
        ));

        // Write file
        File outFile = new File(STORE_FILE);
        try {
            FileIO.writeObject(outFile, (Serializable) data);
            int total = data.values().stream().mapToInt(List::size).sum();
            System.out.println("Initialized " + outFile.getPath() + " with " + total + " words.");
        } catch (Exception e) {
            logger.error("Failed to initialize words file at {}", STORE_FILE, e);
            System.err.println("Failed to initialize words file at: " + STORE_FILE);
            System.exit(1);
        }
    }
}
