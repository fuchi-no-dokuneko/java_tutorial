package tutorial.lesson2.demo;

import java.io.BufferedReader;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

public final class DecoratorDemo {
    private DecoratorDemo() {
    }

    public static void main(String[] args) throws IOException {
        TextProcessor pipeline = new MetricsDecorator(
                new ProfanityMaskDecorator(
                        new LowercaseDecorator(
                                new TrimDecorator(
                                        new PlainTextProcessor()))));

        System.out.println("custom decorators: " + pipeline.process("  BUG reports become design signals  "));
        System.out.println("custom decorators: " + pipeline.process("  another bug  "));

        TextProcessor lambdaDecorator = input -> "[" + pipeline.process(input) + "]";
        System.out.println("lambda decorator: " + lambdaDecorator.process("  BUG wrapper order matters  "));

        byte[] bytes = "first line\nsecond line\n".getBytes(StandardCharsets.UTF_8);
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(
                        new ByteArrayInputStream(bytes), StandardCharsets.UTF_8))) {
            System.out.println("java.io decorator: " + reader.readLine());
        }
    }
}

