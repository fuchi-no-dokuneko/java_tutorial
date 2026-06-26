package tutorial.lesson6.hello;

public record GreetingRequest(String name, String punctuation) {
    public GreetingRequest {
        // Keep request parsing permissive; the service owns defaults and validation.
        name = name == null ? "" : name;
        punctuation = punctuation == null ? "" : punctuation;
    }
}
