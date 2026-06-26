package tutorial.lesson6.hello;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "tutorial.greeting")
public record GreetingProperties(String prefix, String defaultName, int maxNameLength) {
    public GreetingProperties {
        // Configuration values can be missing in tests or local overrides, so normalize them once.
        prefix = defaultText(prefix, "Hello");
        defaultName = defaultText(defaultName, "World");
        if (maxNameLength <= 0) {
            throw new IllegalArgumentException("tutorial.greeting.max-name-length must be positive");
        }
    }

    private static String defaultText(String candidate, String fallback) {
        // Treat blank config the same as absent config so the app always has a usable greeting.
        if (candidate == null || candidate.isBlank()) {
            return fallback;
        }
        return candidate.trim();
    }
}
