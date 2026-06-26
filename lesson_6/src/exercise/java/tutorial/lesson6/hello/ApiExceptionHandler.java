package tutorial.lesson6.hello;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> badRequest(IllegalArgumentException exception) {
        // Convert service validation failures into an HTTP 400 JSON response.
        return ResponseEntity.badRequest()
                .body(new ErrorResponse("bad_request", exception.getMessage()));
    }
}
