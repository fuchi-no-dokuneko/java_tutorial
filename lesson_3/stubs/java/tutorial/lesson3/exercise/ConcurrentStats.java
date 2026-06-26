package tutorial.lesson3.exercise;

import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

public final class ConcurrentStats {
    private ConcurrentStats() {
    }

    public static Map<String, Integer> countWordsSequential(List<String> documents) {
        Map<String, Integer> counts = new HashMap<>();
        for (String document : documents) {
            for (String word : wordsIn(document)) {
                counts.merge(word, 1, Integer::sum);
            }
        }
        return counts;
    }

    public static Map<String, Integer> countWordsParallel(List<String> documents) {
        // TODO: Split documents into tasks, count each document independently, then merge results.
        // The placeholder is correct but sequential so the exercise compiles and runs.
        return countWordsSequential(documents);
    }

    public static Map<String, Integer> mergeCounts(Map<String, Integer> left, Map<String, Integer> right) {
        // TODO: Return a new map containing all counts from left and right.
        return new HashMap<>(left);
    }

    public static Map<String, Integer> mergeAll(List<Map<String, Integer>> maps) {
        // TODO: Merge every map into a new result map. Do not mutate the input maps.
        return Map.of();
    }

    public static int totalWordCount(Map<String, Integer> counts) {
        // TODO: Sum all count values.
        return 0;
    }

    public static Optional<String> topWord(Map<String, Integer> counts) {
        // TODO: Return the word with the largest count. Return Optional.empty() when counts is empty.
        // Break ties alphabetically so results are deterministic.
        return Optional.empty();
    }

    public static List<String> topWords(Map<String, Integer> counts, int limit) {
        // TODO: Validate limit is non-negative, then return up to limit words sorted by
        // count descending and word ascending for ties.
        return List.of();
    }

    public static int countDocumentsContaining(List<String> documents, String word) {
        // TODO: Count documents containing word as an exact case-insensitive token.
        // Blank search words should return 0.
        return 0;
    }

    public static Map<String, Integer> countWordsExcludingStopWords(List<String> documents, Set<String> stopWords) {
        // TODO: Count words but skip stop words. Treat stop words case-insensitively.
        return countWordsSequential(documents);
    }

    public static List<Integer> documentLengthsParallel(List<String> documents) {
        // TODO: Count words per document concurrently while preserving input order.
        return documents.stream()
                .map(document -> wordsIn(document).size())
                .toList();
    }

    private static List<String> wordsIn(String document) {
        if (document == null || document.isBlank()) {
            return List.of();
        }
        return List.of(document.toLowerCase(Locale.ROOT).split("\\W+"))
                .stream()
                .filter(word -> !word.isBlank())
                .toList();
    }
}
