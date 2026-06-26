package tutorial.lesson5.exercise;

public record UserRow(@RecordColumn("user_id") String id, String name) {
}

