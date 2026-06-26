package tutorial.lesson6.hello;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(GreetingProperties.class)
public class SpringHelloApplication {
    public static void main(String[] args) {
        // SpringApplication creates the application context and starts the embedded web server.
        SpringApplication.run(SpringHelloApplication.class, args);
    }
}
