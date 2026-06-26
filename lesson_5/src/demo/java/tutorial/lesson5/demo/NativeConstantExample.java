package tutorial.lesson5.demo;

import java.lang.annotation.Native;

public final class NativeConstantExample {
    private NativeConstantExample() {
    }

    @Native
    public static final int WIRE_FLAG = 7;
}

