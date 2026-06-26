package tutorial.lesson6.hello;

public class GreetingService {
    private final GreetingProperties properties;

    public GreetingService(GreetingProperties properties) {
        // Constructor injection makes the service easy to test without starting the web server.
        this.properties = properties;
    }

    public GreetingResponse hello(String rawName, String rawPunctuation) {
        // TODO: Normalize the input, then build a GreetingResponse from configured prefix.
        return new GreetingResponse("Hello, World!", "World", "!");
    }

    public String normalizeName(String rawName) {
        // TODO: Blank names should use the configured default; extra spaces should collapse.
        return "World";
    }

    public String normalizePunctuation(String rawPunctuation) {
        // TODO: Only !, ?, and . are accepted. Blank input should use !.
        return "!";
    }
}
