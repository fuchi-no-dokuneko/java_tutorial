package tutorial.lesson2.demo;

import java.util.Objects;

public abstract class TextProcessorDecorator implements TextProcessor {
    protected final TextProcessor next;

    protected TextProcessorDecorator(TextProcessor next) {
        this.next = Objects.requireNonNull(next, "next");
    }
}

