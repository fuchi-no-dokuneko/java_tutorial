package tutorial.lesson6.hello;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class GreetingConfiguration {
    @Bean
    public GreetingService greetingService(GreetingProperties properties) {
        // A @Bean method says exactly how Spring should construct a reusable object.
        return new GreetingService(properties);
    }
}
