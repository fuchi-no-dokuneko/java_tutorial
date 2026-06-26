package tutorial.lesson2.demo;

import java.util.concurrent.atomic.AtomicInteger;

public final class MetricsDecorator extends TextProcessorDecorator {
    private final AtomicInteger calls = new AtomicInteger();

    public MetricsDecorator(TextProcessor next) {
        super(next);
    }

    @Override
    public String process(String input) {
        int callNumber = calls.incrementAndGet();
        String output = next.process(input);
        return output + " [processed call " + callNumber + "]";
    }
}

