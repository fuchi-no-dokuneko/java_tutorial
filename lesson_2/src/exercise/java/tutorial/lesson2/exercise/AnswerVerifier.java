package tutorial.lesson2.exercise;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;

public final class AnswerVerifier {
    private AnswerVerifier() {
    }

    public static void main(String[] args) {
        NotificationChannel base = new EmailChannel();
        expectEquals("email to ada: [course] hello",
                NotificationDecorators.withPrefix(base, "[course] ").send("ada", "hello"),
                "prefix transforms before delegate");
        expectEquals("email to ada: hello!",
                NotificationDecorators.withSuffix(base, "!").send("ada", "hello"),
                "suffix transforms before delegate");
        expectEquals("email to ada: HELLO",
                NotificationDecorators.withMessageTransform(base, message -> message.toUpperCase(Locale.ROOT))
                        .send("ada", "hello"),
                "message transform applies before delegate");
        expectEquals("email to ada: hello [rate-limit checked]",
                NotificationDecorators.withRateLimitNote(base).send("ada", "hello"),
                "rate-limit note transforms after delegate");

        List<String> audit = new ArrayList<>();
        NotificationChannel audited = NotificationDecorators.withAuditTrail(
                NotificationDecorators.withPrefix(base, "[course] "),
                audit);
        expectEquals("email to ada: [course] hello", audited.send("ada", "hello"), "audit preserves delegate result");
        expectEquals(List.of("ada:hello"), audit, "audit records original message at this wrapper point");

        NotificationChannel blocked = NotificationDecorators.withBlocklist(base, Set.of("blocked"));
        expectEquals("blocked user: blocked", blocked.send("blocked", "secret"), "blocklist short-circuits");
        expectEquals("email to ada: visible", blocked.send("ada", "visible"), "blocklist delegates allowed user");

        expectEquals("email to ada: abc",
                NotificationDecorators.withTruncation(base, 3).send("ada", "abcdef"),
                "truncation cuts long messages");
        expectEquals("email to ada: ",
                NotificationDecorators.withTruncation(base, 0).send("ada", "abcdef"),
                "truncation supports zero length");

        AtomicInteger attempts = new AtomicInteger();
        NotificationChannel counted = NotificationDecorators.withCounting(base, attempts);
        counted.send("ada", "one");
        counted.send("ada", "two");
        expectEquals(2, attempts.get(), "counting records each attempt");

        NotificationChannel composed = NotificationDecorators.compose(
                base,
                List.of(
                        channel -> NotificationDecorators.withPrefix(channel, "[x] "),
                        channel -> NotificationDecorators.withSuffix(channel, "!"),
                        channel -> NotificationDecorators.withMessageTransform(channel, String::trim)));
        expectEquals("email to ada: [x] hello!",
                composed.send("ada", " hello "),
                "compose applies decorators in listed order");

        expectThrows(() -> NotificationDecorators.withTruncation(base, -1), "negative truncation rejected");

        System.out.println("lesson_2 answers verified");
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
