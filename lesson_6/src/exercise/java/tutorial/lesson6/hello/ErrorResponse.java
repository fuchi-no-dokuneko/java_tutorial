package tutorial.lesson6.hello;

public record ErrorResponse(String error, String message) {
    public ErrorResponse {
        // Error responses stay tiny so learners can focus on HTTP status plus JSON body.
        error = error == null ? "bad_request" : error;
        message = message == null ? "" : message;
    }
}
