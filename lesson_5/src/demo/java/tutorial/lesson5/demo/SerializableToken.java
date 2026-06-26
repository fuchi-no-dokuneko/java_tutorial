package tutorial.lesson5.demo;

import java.io.Serial;
import java.io.Serializable;

public final class SerializableToken implements Serializable {
    @Serial
    private static final long serialVersionUID = 1L;

    private final String value;

    public SerializableToken(String value) {
        this.value = value;
    }

    @Serial
    private Object readResolve() {
        return new SerializableToken(value);
    }

    public String value() {
        return value;
    }
}

