package tutorial.lesson2.exercise;

import java.util.List;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.UnaryOperator;

public final class NotificationDecorators {
    private NotificationDecorators() {
    }

    public static NotificationChannel withPrefix(NotificationChannel base, String prefix) {
        // TODO: Return a channel that prepends prefix to the message before delegating.
        // Keep the same userId. The current implementation is a compilable placeholder.
        return base;
    }

    public static NotificationChannel withSuffix(NotificationChannel base, String suffix) {
        // TODO: Return a channel that appends suffix to the message before delegating.
        return base;
    }

    public static NotificationChannel withMessageTransform(NotificationChannel base, UnaryOperator<String> transform) {
        // TODO: Return a channel that applies transform to the message before delegating.
        return base;
    }

    public static NotificationChannel withRateLimitNote(NotificationChannel base) {
        // TODO: Return a channel that appends " [rate-limit checked]" to the delegated result.
        return base;
    }

    public static NotificationChannel withAuditTrail(NotificationChannel base, List<String> auditLog) {
        // TODO: Return a channel that records "userId:message" in auditLog before delegating.
        return base;
    }

    public static NotificationChannel withBlocklist(NotificationChannel base, Set<String> blockedUserIds) {
        // TODO: Return "blocked user: <userId>" without delegating when userId is blocked.
        return base;
    }

    public static NotificationChannel withTruncation(NotificationChannel base, int maxChars) {
        // TODO: Validate maxChars is non-negative, then truncate messages longer than maxChars.
        return base;
    }

    public static NotificationChannel withCounting(NotificationChannel base, AtomicInteger attempts) {
        // TODO: Increment attempts once for every send attempt that reaches this decorator.
        return base;
    }

    public static NotificationChannel compose(
            NotificationChannel base,
            List<UnaryOperator<NotificationChannel>> decorators) {
        // TODO: Apply decorators from first to last, returning the final wrapped channel.
        return base;
    }
}
