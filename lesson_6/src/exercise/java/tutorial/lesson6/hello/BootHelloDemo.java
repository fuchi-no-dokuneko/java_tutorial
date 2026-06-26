package tutorial.lesson6.hello;

import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;

import org.springframework.boot.SpringApplication;
import org.springframework.context.ConfigurableApplicationContext;

public final class BootHelloDemo {
    private BootHelloDemo() {
    }

    public static void main(String[] args) throws IOException, InterruptedException {
        // The demo starts a real embedded server on a random port, calls it, then shuts it down.
        SpringApplication app = new SpringApplication(SpringHelloApplication.class);
        try (ConfigurableApplicationContext context = app.run(
                "--server.address=127.0.0.1",
                "--server.port=0",
                "--logging.level.root=warn",
                "--spring.main.banner-mode=off")) {
            int port = context.getEnvironment().getRequiredProperty("local.server.port", Integer.class);
            HttpClient client = HttpClient.newHttpClient();

            System.out.println("GET / -> " + get(client, port, "/"));
            System.out.println("GET /hello?name=Ada -> " + get(client, port, "/hello?name=Ada"));
            System.out.println("GET /hello?name=Linus&punctuation=%3F -> "
                    + get(client, port, "/hello?name=Linus&punctuation=%3F"));
            System.out.println("POST /hello -> " + post(client, port, "/hello",
                    "{\"name\":\"Grace Hopper\",\"punctuation\":\".\"}"));
        }
    }

    private static String get(HttpClient client, int port, String pathAndQuery)
            throws IOException, InterruptedException {
        // A tiny JDK HttpClient call keeps the demo independent from browser tooling.
        HttpRequest request = HttpRequest.newBuilder(uri(port, pathAndQuery)).GET().build();
        return client.send(request, HttpResponse.BodyHandlers.ofString()).body();
    }

    private static String post(HttpClient client, int port, String path, String json)
            throws IOException, InterruptedException {
        // POST shows the same service behavior behind a JSON request body.
        HttpRequest request = HttpRequest.newBuilder(uri(port, path))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();
        return client.send(request, HttpResponse.BodyHandlers.ofString()).body();
    }

    private static URI uri(int port, String pathAndQuery) {
        // Build a loopback URI because the demo server is private to this process.
        return URI.create("http://127.0.0.1:" + port + pathAndQuery);
    }
}
