package tutorial.lesson5.demo;

public record AnnotatedUser(@RecordKey("primary") String id, String name) {
}

