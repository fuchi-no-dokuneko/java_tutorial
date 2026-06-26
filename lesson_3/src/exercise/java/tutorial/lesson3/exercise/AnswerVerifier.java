package tutorial.lesson3.exercise;

import java.util.List;
import java.util.Map;
import java.util.Set;

public final class AnswerVerifier {
    private AnswerVerifier() {
    }

    public static void main(String[] args) {
        List<String> docs = List.of(
                "Java threads need clear ownership",
                "Clear ownership makes threads boring",
                "Boring threads are good threads",
                "",
                "THREADS, threads; futures."
        );

        Map<String, Integer> sequential = ConcurrentStats.countWordsSequential(docs);
        Map<String, Integer> parallel = ConcurrentStats.countWordsParallel(docs);
        expectEquals(sequential, parallel, "parallel count matches sequential count");
        expectEquals(6, parallel.get("threads"), "case-insensitive token counting");
        expectEquals(0, ConcurrentStats.countWordsParallel(List.of()).size(), "empty input returns empty map");

        Map<String, Integer> left = Map.of("java", 1, "threads", 2);
        Map<String, Integer> right = Map.of("threads", 3, "futures", 1);
        expectEquals(Map.of("java", 1, "threads", 5, "futures", 1),
                ConcurrentStats.mergeCounts(left, right),
                "mergeCounts adds overlapping keys");
        expectEquals(Map.of("java", 1, "threads", 2), left, "mergeCounts does not mutate left");
        expectEquals(Map.of("a", 3, "b", 3, "c", 1),
                ConcurrentStats.mergeAll(List.of(Map.of("a", 1), Map.of("a", 2, "b", 3), Map.of("c", 1))),
                "mergeAll combines all maps");

        expectEquals(18, ConcurrentStats.totalWordCount(parallel), "totalWordCount sums values");
        expectEquals("threads", ConcurrentStats.topWord(parallel).orElseThrow(), "topWord finds max");
        expectEquals(List.of("threads", "boring", "clear"),
                ConcurrentStats.topWords(parallel, 3),
                "topWords sorts by count descending then word ascending");
        expectEquals(List.of(), ConcurrentStats.topWords(parallel, 0), "topWords supports zero limit");

        expectEquals(4, ConcurrentStats.countDocumentsContaining(docs, "threads"), "exact document contains count");
        expectEquals(0, ConcurrentStats.countDocumentsContaining(docs, "thread"), "partial word does not match");
        expectEquals(0, ConcurrentStats.countDocumentsContaining(docs, " "), "blank search word returns zero");

        Map<String, Integer> withoutStops = ConcurrentStats.countWordsExcludingStopWords(docs, Set.of("THREADS", "are"));
        expectEquals(false, withoutStops.containsKey("threads"), "stop words are case-insensitive");
        expectEquals(false, withoutStops.containsKey("are"), "stop words are removed");
        expectEquals(2, withoutStops.get("boring"), "non-stop words remain counted");

        expectEquals(List.of(5, 5, 5, 0, 3),
                ConcurrentStats.documentLengthsParallel(docs),
                "documentLengthsParallel preserves input order");

        expectThrows(() -> ConcurrentStats.topWords(parallel, -1), "negative topWords limit rejected");

        System.out.println("lesson_3 answers verified");
    }

    private static void expectEquals(Object expected, Object actual, String label) {
        if (!expected.equals(actual)) {
            throw new AssertionError(label + ": expected " + expected + " but got " + actual);
        }
    }

    private static void expectThrows(Runnable action, String label) {
        try {
            action.run();
        } catch (IllegalArgumentException expected) {
            return;
        }
        throw new AssertionError(label + ": expected IllegalArgumentException");
    }
}
