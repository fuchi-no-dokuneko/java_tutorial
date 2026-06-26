package tutorial.lesson2.demo;

public final class ProfanityMaskDecorator extends TextProcessorDecorator {
    public ProfanityMaskDecorator(TextProcessor next) {
        super(next);
    }

    @Override
    public String process(String input) {
        return next.process(input).replace("bug", "b*g");
    }
}

