package hac.backendex3.repositories;

import org.springframework.stereotype.Repository;

import java.io.*;
import java.util.*;

/** Persistence of categories using Java Object Streams (categories.ser). */
@Repository
public class CategoryRepository {

    private static final String FILE = "categories.ser";
    private final Set<String> categories = new HashSet<>();

    public CategoryRepository() { load(); }

    @SuppressWarnings("unchecked")
    private synchronized void load() {
        File f = new File(FILE);
        if (!f.exists()) return;
        try (ObjectInputStream in = new ObjectInputStream(new FileInputStream(f))) {
            Object o = in.readObject();
            if (o instanceof Set<?> s) {
                categories.clear();
                for (Object x : s) if (x instanceof String) categories.add((String) x);
            }
        } catch (IOException | ClassNotFoundException e) {
            throw new RuntimeException("Failed to load categories: " + e.getMessage(), e);
        }
    }

    private synchronized void save() {
        try (ObjectOutputStream out = new ObjectOutputStream(new FileOutputStream(FILE))) {
            out.writeObject(new HashSet<>(categories));
        } catch (IOException e) {
            throw new RuntimeException("Failed to save categories: " + e.getMessage(), e);
        }
    }

    public synchronized Set<String> getAll() {
        return new HashSet<>(categories);
    }

    public synchronized boolean add(String name) {
        boolean changed = categories.add(normalize(name));
        if (changed) save();
        return changed;
    }

    public synchronized boolean remove(String name) {
        boolean changed = categories.remove(normalize(name));
        if (changed) save();
        return changed;
    }

    public synchronized void clearAll() {
        categories.clear();
        save();
    }

    private static String normalize(String s) { return (s == null ? "" : s.trim().toLowerCase()); }
}
