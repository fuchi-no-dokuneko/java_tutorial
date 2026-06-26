package tutorial.lesson3.exercise;

import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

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
        if (documents.isEmpty()) {
            return Map.of();
        }
        int workers = Math.min(4, documents.size());
        try (ExecutorService pool = Executors.newFixedThreadPool(workers)) {
            List<Future<Map<String, Integer>>> futures = documents.stream()
                    .map(document -> pool.submit(() -> countWordsSequential(List.of(document))))
                    .toList();

            Map<String, Integer> merged = new HashMap<>();
            for (Future<Map<String, Integer>> future : futures) {
                merged = mergeCounts(merged, future.get());
            }
            return merged;
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("word count interrupted", exception);
        } catch (ExecutionException exception) {
            throw new IllegalStateException("word count task failed", exception);
        }
    }

    public static Map<String, Integer> mergeCounts(Map<String, Integer> left, Map<String, Integer> right) {
        Map<String, Integer> merged = new HashMap<>(left);
        right.forEach((word, count) -> merged.merge(word, count, Integer::sum));
        return merged;
    }

    public static Map<String, Integer> mergeAll(List<Map<String, Integer>> maps) {
        Map<String, Integer> merged = new HashMap<>();
        for (Map<String, Integer> map : maps) {
            merged = mergeCounts(merged, map);
        }
        return merged;
    }

    public static int totalWordCount(Map<String, Integer> counts) {
        return counts.values()
                .stream()
                .mapToInt(Integer::intValue)
                .sum();
    }

    public static Optional<String> topWord(Map<String, Integer> counts) {
        return topWords(counts, 1).stream().findFirst();
    }

    public static List<String> topWords(Map<String, Integer> counts, int limit) {
        if (limit < 0) {
            throw new IllegalArgumentException("limit must be non-negative");
        }
        return counts.entrySet()
                .stream()
                .sorted(Comparator.<Map.Entry<String, Integer>>comparingInt(Map.Entry::getValue)
                        .reversed()
                        .thenComparing(Map.Entry::getKey))
                .limit(limit)
                .map(Map.Entry::getKey)
                .toList();
    }

    public static int countDocumentsContaining(List<String> documents, String word) {
        if (word == null || word.isBlank()) {
            return 0;
        }
        String target = word.toLowerCase(Locale.ROOT);
        int count = 0;
        for (String document : documents) {
            if (wordsIn(document).contains(target)) {
                count++;
            }
        }
        return count;
    }

    public static Map<String, Integer> countWordsExcludingStopWords(List<String> documents, Set<String> stopWords) {
        Set<String> normalizedStopWords = stopWords.stream()
                .map(word -> word.toLowerCase(Locale.ROOT))
                .collect(java.util.stream.Collectors.toSet());
        Map<String, Integer> counts = new HashMap<>();
        for (String document : documents) {
            for (String word : wordsIn(document)) {
                if (!normalizedStopWords.contains(word)) {
                    counts.merge(word, 1, Integer::sum);
                }
            }
        }
        return counts;
    }

    public static List<Integer> documentLengthsParallel(List<String> documents) {
        if (documents.isEmpty()) {
            return List.of();
        }
        int workers = Math.min(4, documents.size());
        try (ExecutorService pool = Executors.newFixedThreadPool(workers)) {
            List<Future<Integer>> futures = documents.stream()
                    .map(document -> pool.submit(() -> wordsIn(document).size()))
                    .toList();
            java.util.ArrayList<Integer> lengths = new java.util.ArrayList<>();
            for (Future<Integer> future : futures) {
                lengths.add(future.get());
            }
            return List.copyOf(lengths);
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("document length count interrupted", exception);
        } catch (ExecutionException exception) {
            throw new IllegalStateException("document length task failed", exception);
        }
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
