package hac.backendex3.services;

import hac.backendex3.repositories.ScoreEntry;
import org.springframework.stereotype.Service;

import java.io.*;
import java.time.Instant;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class ScoreService {

    // שומר רק שיא אחד לכל ניק (normalized = lowercase+trim)
    private final Map<String, ScoreEntry> bestByNickname = new ConcurrentHashMap<>();

    // קובץ התמדה (יחסי לתיקיית הרצה של ה־jar)
    private static final String STORE_FILE = "scores.ser";

    public ScoreService() {
        loadFromDisk();
    }

    public static String normalize(String s) {
        return s == null ? "" : s.trim().toLowerCase(Locale.ROOT);
    }

    /** שליחת ניקוד: יעדכן רק אם השיא החדש טוב יותר; שלילי מותר */
    public synchronized ScoreEntry submit(String nicknameRaw, int score) {
        final String nick = normalize(nicknameRaw);
        if (nick.isEmpty()) throw new IllegalArgumentException("Nickname required");
        // *** חשוב: לא חוסמים ניקוד שלילי ***

        ScoreEntry existing = bestByNickname.get(nick);
        if (existing == null || score > existing.getScore()) {
            ScoreEntry updated = new ScoreEntry(nick, score, Instant.now());
            bestByNickname.put(nick, updated);
            saveToDisk();
            return updated; // שיא חדש/עודכן
        } else {
            // לא שופר => מחזירים את הקיים, ללא כתיבה לדיסק
            return existing;
        }
    }

    /** Top N לפי ניקוד יורד, ואם יש שוויון – לפי תאריך (ישן קודם/חדש אחריו) */
    public List<ScoreEntry> top(int limit) {
        return bestByNickname.values().stream()
                .sorted(Comparator.comparingInt(ScoreEntry::getScore).reversed()
                        .thenComparing(ScoreEntry::getSubmittedAt))
                .limit(Math.max(0, limit))
                .toList();
    }

    /** כל השיאים (אם צריך) */
    public List<ScoreEntry> all() {
        return bestByNickname.values().stream()
                .sorted(Comparator.comparingInt(ScoreEntry::getScore).reversed()
                        .thenComparing(ScoreEntry::getSubmittedAt))
                .toList();
    }

    /** איפוס הכול */
    public synchronized void clearAll() {
        bestByNickname.clear();
        saveToDisk();
    }

    // ================== Persistence ==================

    @SuppressWarnings("unchecked")
    private void loadFromDisk() {
        File f = new File(STORE_FILE);
        if (!f.exists()) return;
        try (ObjectInputStream ois = new ObjectInputStream(new FileInputStream(f))) {
            Object obj = ois.readObject();
            if (obj instanceof Map<?, ?> map) {
                bestByNickname.clear();
                map.forEach((k, v) -> {
                    if (k instanceof String && v instanceof ScoreEntry se) {
                        bestByNickname.put((String) k, se);
                    }
                });
            }
        } catch (Exception ignored) {
            // אם יש קובץ פגום, פשוט מתחילים נקי
        }
    }

    private void saveToDisk() {
        try (ObjectOutputStream oos = new ObjectOutputStream(new FileOutputStream(STORE_FILE))) {
            oos.writeObject(bestByNickname);
        } catch (IOException ignored) {
        }
    }
}
