package tutorial.lesson6.hello;

public record GreetingResponse(String message, String name, String punctuation) {
    public GreetingResponse {
        // Records are a compact way to describe the JSON shape returned by this API.
        if (message == null || name == null || punctuation == null) {
            throw new IllegalArgumentException("greeting response fields must not be null");
        }
    }
}
