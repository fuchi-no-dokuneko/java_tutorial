package tutorial.lesson5.demo;

import java.util.ArrayList;
import java.util.List;

public final class AnnotationUtilities {
    private AnnotationUtilities() {
    }

    @SafeVarargs
    public static <T> List<T> flatten(List<T>... lists) {
        List<T> flattened = new ArrayList<>();
        for (List<T> list : lists) {
            flattened.addAll(list);
        }
        return List.copyOf(flattened);
    }

    @SuppressWarnings({"rawtypes", "unchecked"})
    public static List<String> rawListDemo() {
        List raw = new ArrayList();
        raw.add("unchecked but contained");
        return raw;
    }

    @Deprecated(since = "1.0", forRemoval = false)
    public static String oldEndpoint() {
        return "legacy endpoint still callable";
    }
}

