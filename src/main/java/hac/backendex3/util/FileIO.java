package hac.backendex3.util;

import java.io.*;
import java.nio.file.Files;

public final class FileIO {
    private FileIO() {}

    /** דואג שתיקיית האב קיימת (אידמפוטנטי). */
    public static void ensureParentDir(File file) throws IOException {
        File parent = file.getParentFile();
        if (parent != null) {
            Files.createDirectories(parent.toPath());
        }
    }

    /** כתיבה סריאלית בטוחה לכל אובייקט Serializable. */
    public static void writeObject(File file, Serializable obj) throws IOException {
        ensureParentDir(file);
        try (ObjectOutputStream oos =
                     new ObjectOutputStream(new BufferedOutputStream(Files.newOutputStream(file.toPath())))) {
            oos.writeObject(obj);
            oos.flush();
        }
    }
}
