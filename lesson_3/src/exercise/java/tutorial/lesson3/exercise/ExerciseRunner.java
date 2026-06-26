package tutorial.lesson3.exercise;

import java.util.List;
import java.util.Map;
import java.util.Set;

public final class ExerciseRunner {
    private ExerciseRunner() {
    }

    public static void main(String[] args) {
        List<String> docs = List.of(
                "Java threads need clear ownership",
                "Clear ownership makes threads boring",
                "Boring threads are good threads"
        );
        Map<String, Integer> counts = ConcurrentStats.countWordsParallel(docs);
        System.out.println("counts: " + counts);
        System.out.println("total words: " + ConcurrentStats.totalWordCount(counts));
        System.out.println("top word: " + ConcurrentStats.topWord(counts).orElse("<none>"));
        System.out.println("top 3: " + ConcurrentStats.topWords(counts, 3));
        System.out.println("documents containing threads: " + ConcurrentStats.countDocumentsContaining(docs, "threads"));
        System.out.println("without stop words: " + ConcurrentStats.countWordsExcludingStopWords(docs, Set.of("are", "need")));
        System.out.println("document lengths: " + ConcurrentStats.documentLengthsParallel(docs));
    }
}
