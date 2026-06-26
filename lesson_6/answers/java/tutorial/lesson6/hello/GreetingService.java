package tutorial.lesson6.hello;

import java.util.Set;

public class GreetingService {
    private static final Set<String> ALLOWED_PUNCTUATION = Set.of("!", "?", ".");

    private final GreetingProperties properties;

    public GreetingService(GreetingProperties properties) {
        // Constructor injection makes the service easy to test without starting the web server.
        this.properties = properties;
    }

    public GreetingResponse hello(String rawName, String rawPunctuation) {
        // Normalize first so the controller, tests, and demo all share one behavior contract.
        String name = normalizeName(rawName);
        String punctuation = normalizePunctuation(rawPunctuation);
        return new GreetingResponse(properties.prefix() + ", " + name + punctuation, name, punctuation);
    }

    public String normalizeName(String rawName) {
        // Treat null, blank, and whitespace-only names as "use the configured default".
        String candidate = rawName == null ? "" : rawName.trim().replaceAll("\\s+", " ");
        if (candidate.isBlank()) {
            candidate = properties.defaultName();
        }
        if (candidate.length() > properties.maxNameLength()) {
            throw new IllegalArgumentException("name must be at most " + properties.maxNameLength() + " characters");
        }
        return candidate;
    }

    public String normalizePunctuation(String rawPunctuation) {
        // Keep the API deliberately small: one punctuation mark, chosen from an allow-list.
        String candidate = rawPunctuation == null || rawPunctuation.isBlank() ? "!" : rawPunctuation.trim();
        if (!ALLOWED_PUNCTUATION.contains(candidate)) {
            throw new IllegalArgumentException("punctuation must be one of !, ?, or .");
        }
        return candidate;
    }
}
