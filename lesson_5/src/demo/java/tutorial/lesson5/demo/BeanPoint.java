package tutorial.lesson5.demo;

import java.beans.ConstructorProperties;

public final class BeanPoint {
    private final int x;
    private final int y;

    @ConstructorProperties({"x", "y"})
    public BeanPoint(int x, int y) {
        this.x = x;
        this.y = y;
    }

    public int x() {
        return x;
    }

    public int y() {
        return y;
    }
}

