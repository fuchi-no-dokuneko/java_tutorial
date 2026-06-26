package tutorial.lesson6.hello;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;

public class SpringHelloApplicationTest {
    private static ConfigurableApplicationContext context;
    private static int port;

    private final HttpClient client = HttpClient.newHttpClient();

    @BeforeAll
    public static void startServer() {
        // Start the actual app on a random port without using a Spring test context.
        SpringApplication app = new SpringApplication(SpringHelloApplication.class);
        context = app.run(
                "--server.address=127.0.0.1",
                "--server.port=0",
                "--logging.level.root=warn",
                "--spring.main.banner-mode=off");
        port = context.getEnvironment().getRequiredProperty("local.server.port", Integer.class);
    }

    @AfterAll
    public static void stopServer() {
        // Close the embedded server so Maven exits cleanly after the tests finish.
        context.close();
    }

    @Test
    public void getHelloEndpointReturnsJsonGreeting() throws IOException, InterruptedException {
        // The test server uses a random port so it never competes with a learner's port 8080.
        HttpResponse<String> response = get("/hello?name=Ada&punctuation=.");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body())
                .contains("\"message\":\"Hello, Ada.\"")
                .contains("\"name\":\"Ada\"")
                .contains("\"punctuation\":\".\"");
    }

    @Test
    public void postHelloEndpointUsesSameServiceRules() throws IOException, InterruptedException {
        // The POST endpoint should not duplicate greeting logic; it delegates to GreetingService.
        HttpResponse<String> response = post("/hello", "{\"name\":\"Grace Hopper\",\"punctuation\":\"?\"}");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body())
                .contains("\"message\":\"Hello, Grace Hopper?\"")
                .contains("\"name\":\"Grace Hopper\"")
                .contains("\"punctuation\":\"?\"");
    }

    @Test
    public void badPunctuationReturnsHttpBadRequest() throws IOException, InterruptedException {
        // Service exceptions are translated into a clear 400 response by ApiExceptionHandler.
        HttpResponse<String> response = get("/hello?name=Ada&punctuation=%40");

        assertThat(response.statusCode()).isEqualTo(400);
        assertThat(response.body())
                .contains("\"error\":\"bad_request\"")
                .contains("punctuation");
    }

    @Test
    public void simpleHealthEndpointReturnsUp() throws IOException, InterruptedException {
        // This tiny health endpoint gives learners a second GET route without adding Actuator yet.
        HttpResponse<String> response = get("/health/simple");

        assertThat(response.statusCode()).isEqualTo(200);
        assertThat(response.body()).contains("UP");
    }

    private HttpResponse<String> get(String pathAndQuery) throws IOException, InterruptedException {
        // Using the JDK client keeps the test close to what curl does in the workbook.
        HttpRequest request = HttpRequest.newBuilder(uri(pathAndQuery)).GET().build();
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private HttpResponse<String> post(String path, String json) throws IOException, InterruptedException {
        // POST tests prove that JSON input reaches the same service rules as query strings.
        HttpRequest request = HttpRequest.newBuilder(uri(path))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();
        return client.send(request, HttpResponse.BodyHandlers.ofString());
    }

    private URI uri(String pathAndQuery) {
        // The random port is captured after the embedded server starts.
        return URI.create("http://127.0.0.1:" + port + pathAndQuery);
    }
}
