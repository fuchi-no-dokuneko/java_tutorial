package tutorial.lesson2.demo;

public final class TrimDecorator extends TextProcessorDecorator {
    public TrimDecorator(TextProcessor next) {
        super(next);
    }

    @Override
    public String process(String input) {
        return next.process(input).trim();
    }
}

