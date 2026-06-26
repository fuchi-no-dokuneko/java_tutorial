package tutorial.lesson2.exercise;

import java.util.List;
import java.util.Objects;
import java.util.Set;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.UnaryOperator;

public final class NotificationDecorators {
    private NotificationDecorators() {
    }

    public static NotificationChannel withPrefix(NotificationChannel base, String prefix) {
        Objects.requireNonNull(base, "base");
        Objects.requireNonNull(prefix, "prefix");
        return (userId, message) -> base.send(userId, prefix + message);
    }

    public static NotificationChannel withSuffix(NotificationChannel base, String suffix) {
        Objects.requireNonNull(base, "base");
        Objects.requireNonNull(suffix, "suffix");
        return (userId, message) -> base.send(userId, message + suffix);
    }

    public static NotificationChannel withMessageTransform(NotificationChannel base, UnaryOperator<String> transform) {
        Objects.requireNonNull(base, "base");
        Objects.requireNonNull(transform, "transform");
        return (userId, message) -> base.send(userId, transform.apply(message));
    }

    public static NotificationChannel withRateLimitNote(NotificationChannel base) {
        Objects.requireNonNull(base, "base");
        return (userId, message) -> base.send(userId, message) + " [rate-limit checked]";
    }

    public static NotificationChannel withAuditTrail(NotificationChannel base, List<String> auditLog) {
        Objects.requireNonNull(base, "base");
        Objects.requireNonNull(auditLog, "auditLog");
        return (userId, message) -> {
            auditLog.add(userId + ":" + message);
            return base.send(userId, message);
        };
    }

    public static NotificationChannel withBlocklist(NotificationChannel base, Set<String> blockedUserIds) {
        Objects.requireNonNull(base, "base");
        Objects.requireNonNull(blockedUserIds, "blockedUserIds");
        return (userId, message) -> {
            if (blockedUserIds.contains(userId)) {
                return "blocked user: " + userId;
            }
            return base.send(userId, message);
        };
    }

    public static NotificationChannel withTruncation(NotificationChannel base, int maxChars) {
        Objects.requireNonNull(base, "base");
        if (maxChars < 0) {
            throw new IllegalArgumentException("maxChars must be non-negative");
        }
        return (userId, message) -> {
            String safeMessage = message.length() <= maxChars ? message : message.substring(0, maxChars);
            return base.send(userId, safeMessage);
        };
    }

    public static NotificationChannel withCounting(NotificationChannel base, AtomicInteger attempts) {
        Objects.requireNonNull(base, "base");
        Objects.requireNonNull(attempts, "attempts");
        return (userId, message) -> {
            attempts.incrementAndGet();
            return base.send(userId, message);
        };
    }

    public static NotificationChannel compose(
            NotificationChannel base,
            List<UnaryOperator<NotificationChannel>> decorators) {
        Objects.requireNonNull(base, "base");
        Objects.requireNonNull(decorators, "decorators");
        NotificationChannel current = base;
        for (UnaryOperator<NotificationChannel> decorator : decorators) {
            current = Objects.requireNonNull(decorator, "decorator").apply(current);
        }
        return current;
    }
}
