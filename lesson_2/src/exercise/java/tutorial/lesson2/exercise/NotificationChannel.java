package tutorial.lesson2.exercise;

@FunctionalInterface
public interface NotificationChannel {
    String send(String userId, String message);
}

