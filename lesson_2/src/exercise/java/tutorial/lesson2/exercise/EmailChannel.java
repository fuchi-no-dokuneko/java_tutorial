package tutorial.lesson2.exercise;

public final class EmailChannel implements NotificationChannel {
    @Override
    public String send(String userId, String message) {
        return "email to " + userId + ": " + message;
    }
}

