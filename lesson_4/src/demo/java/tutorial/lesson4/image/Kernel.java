package tutorial.lesson4.image;

public record Kernel(double[][] weights) {
    public Kernel {
        if (weights == null || weights.length == 0 || weights[0].length == 0) {
            throw new IllegalArgumentException("kernel weights must not be empty");
        }
        int width = weights[0].length;
        for (double[] row : weights) {
            if (row.length != width) {
                throw new IllegalArgumentException("kernel rows must have equal width");
            }
        }
    }

    public int width() {
        return weights[0].length;
    }

    public int height() {
        return weights.length;
    }

    public double at(int x, int y) {
        return weights[y][x];
    }

    public static Kernel sobelX() {
        return new Kernel(new double[][] {
                {-1, 0, 1},
                {-2, 0, 2},
                {-1, 0, 1}
        });
    }

    public static Kernel sobelY() {
        return new Kernel(new double[][] {
                {-1, -2, -1},
                {0, 0, 0},
                {1, 2, 1}
        });
    }

    public static Kernel boxBlur3() {
        double v = 1.0 / 9.0;
        return new Kernel(new double[][] {
                {v, v, v},
                {v, v, v},
                {v, v, v}
        });
    }
}

