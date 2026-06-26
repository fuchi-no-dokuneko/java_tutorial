package tutorial.lesson2.demo;

import java.util.Locale;

public final class LowercaseDecorator extends TextProcessorDecorator {
    public LowercaseDecorator(TextProcessor next) {
        super(next);
    }

    @Override
    public String process(String input) {
        return next.process(input).toLowerCase(Locale.ROOT);
    }
}

