package tutorial.lesson6.hello;

import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {
    private final GreetingService greetings;

    public HelloController(GreetingService greetings) {
        // Spring injects the service bean because GreetingService is created below.
        this.greetings = greetings;
    }

    @GetMapping("/")
    public Map<String, String> index() {
        // Return plain JSON so the first endpoint is easy to inspect with curl.
        return Map.of(
                "lesson", "lesson_6",
                "try", "/hello?name=Ada",
                "post", "POST /hello with JSON {\"name\":\"Grace\",\"punctuation\":\".\"}");
    }

    @GetMapping("/hello")
    public GreetingResponse hello(
            @RequestParam(defaultValue = "") String name,
            @RequestParam(defaultValue = "!") String punctuation) {
        // Query parameters enter as strings; the service handles defaults and edge cases.
        return greetings.hello(name, punctuation);
    }

    @PostMapping("/hello")
    public GreetingResponse helloJson(@RequestBody GreetingRequest request) {
        // JSON requests reuse the same service contract as the GET endpoint.
        return greetings.hello(request.name(), request.punctuation());
    }

    @GetMapping("/health/simple")
    public Map<String, String> health() {
        // This is intentionally smaller than Actuator so lesson one stays dependency-light.
        return Map.of("status", "UP");
    }
}
