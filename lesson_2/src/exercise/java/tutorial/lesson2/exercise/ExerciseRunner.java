package tutorial.lesson2.exercise;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;

public final class ExerciseRunner {
    private ExerciseRunner() {
    }

    public static void main(String[] args) {
        List<String> audit = new ArrayList<>();
        NotificationChannel channel = NotificationDecorators.withRateLimitNote(
                NotificationDecorators.withAuditTrail(
                        NotificationDecorators.withPrefix(new EmailChannel(), "[course] "),
                        audit));

        System.out.println(channel.send("ada", "decorators compose"));
        System.out.println("audit log: " + audit);

        AtomicInteger attempts = new AtomicInteger();
        NotificationChannel learnerPipeline = NotificationDecorators.compose(
                new EmailChannel(),
                List.of(
                        base -> NotificationDecorators.withPrefix(base, "[lab] "),
                        base -> NotificationDecorators.withSuffix(base, "!"),
                        base -> NotificationDecorators.withMessageTransform(base, message -> message.toUpperCase(Locale.ROOT)),
                        base -> NotificationDecorators.withTruncation(base, 18),
                        base -> NotificationDecorators.withCounting(base, attempts),
                        base -> NotificationDecorators.withBlocklist(base, Set.of("blocked"))));

        System.out.println(learnerPipeline.send("grace", "decorate carefully"));
        System.out.println(learnerPipeline.send("blocked", "secret"));
        System.out.println("attempts: " + attempts.get());
    }
}
