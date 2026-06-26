package tutorial.lesson6.hello;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.api.Test;

public class GreetingServiceTest {
    private final GreetingService service = new GreetingService(new GreetingProperties("Hello", "World", 40));

    @Test
    public void buildsDefaultGreetingWhenNameIsMissing() {
        // Blank query parameters should behave like the classic Hello World example.
        assertThat(service.hello("", "").message()).isEqualTo("Hello, World!");
    }

    @Test
    public void trimsAndCollapsesNameWhitespace() {
        // Web input often carries accidental whitespace; normalize it before building JSON.
        assertThat(service.hello("  Grace   Hopper  ", ".").message()).isEqualTo("Hello, Grace Hopper.");
    }

    @Test
    public void acceptsQuestionMarkPunctuation() {
        // The punctuation allow-list includes the three examples used by the lesson.
        assertThat(service.hello("Ada", "?").punctuation()).isEqualTo("?");
    }

    @Test
    public void rejectsUnsupportedPunctuation() {
        // Invalid input should fail in the service so every controller path gets the same rule.
        assertThatThrownBy(() -> service.hello("Ada", "@"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("punctuation");
    }

    @Test
    public void rejectsNamesLongerThanConfigurationAllows() {
        // Configuration-driven limits are easier to test when the service is not tied to HTTP.
        GreetingService shortLimit = new GreetingService(new GreetingProperties("Hello", "World", 5));
        assertThatThrownBy(() -> shortLimit.hello("Alexandra", "!"))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("at most 5");
    }
}
