package hac.backendex3.repositories;

import org.springframework.stereotype.Repository;

import java.io.*;
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

/** Persistence of categories using Java Object Streams (src/main/java/hac/backendex3/data/categories.ser). */
@Repository
public class CategoryRepository {

    private static final String FILE = "src/main/java/hac/backendex3/data/categories.ser";

    private final Set<String> categories = new HashSet<>();

    public CategoryRepository() {
        load();
    }

    @SuppressWarnings("unchecked")
    private synchronized void load() {
        File f = new File(FILE);
        if (!f.exists()) return;
        try (ObjectInputStream in = new ObjectInputStream(new FileInputStream(f))) {
            Object o = in.readObject();
            if (o instanceof Set<?> s) {
                categories.clear();
                for (Object x : s) {
                    if (x instanceof String name) {
                        categories.add(normalize(name));
                    }
                }
            }
        } catch (IOException | ClassNotFoundException e) {
            throw new RuntimeException("Failed to load categories: " + e.getMessage(), e);
        }
    }

    private synchronized void save() {
        try {
            File f = new File(FILE);
            File parent = f.getParentFile();
            if (parent != null && !parent.exists()) {
                if (!parent.mkdirs() && !parent.exists()) {
                    throw new IOException("Could not create directory: " + parent.getAbsolutePath());
                }
            }
            try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream(f))) {
                out.writeObject(new HashSet<>(categories));
            }
        } catch (IOException e) {
            throw new RuntimeException("Failed to save categories: " + e.getMessage(), e);
        }
    }

    public synchronized Set<String> getAll() {
        return new HashSet<>(categories);
    }

    public synchronized boolean add(String name) {
        String n = normalize(name);
        boolean changed = !n.isEmpty() && categories.add(n);
        if (changed) save();
        return changed;
    }

    public synchronized boolean remove(String name) {
        String n = normalize(name);
        boolean changed = categories.remove(n);
        if (changed) save();
        return changed;
    }

    public synchronized void clearAll() {
        categories.clear();
        save();
    }

    private static String normalize(String s) {
        return Objects.toString(s, "").trim().toLowerCase();
    }
}
