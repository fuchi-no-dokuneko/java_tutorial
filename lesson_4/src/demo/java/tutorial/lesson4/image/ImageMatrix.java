package tutorial.lesson4.image;

import java.awt.image.BufferedImage;
import java.util.Objects;

public final class ImageMatrix {
    private final int width;
    private final int height;
    private final double[][] values;

    public ImageMatrix(int width, int height) {
        if (width <= 0 || height <= 0) {
            throw new IllegalArgumentException("width and height must be positive");
        }
        this.width = width;
        this.height = height;
        this.values = new double[height][width];
    }

    public int width() {
        return width;
    }

    public int height() {
        return height;
    }

    public double get(int x, int y) {
        return values[y][x];
    }

    public double getClamped(int x, int y) {
        int safeX = Math.max(0, Math.min(width - 1, x));
        int safeY = Math.max(0, Math.min(height - 1, y));
        return values[safeY][safeX];
    }

    public void set(int x, int y, double value) {
        values[y][x] = value;
    }

    public static ImageMatrix syntheticTestPattern(int width, int height) {
        ImageMatrix matrix = new ImageMatrix(width, height);
        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                boolean inBox = x > width / 4 && x < width * 3 / 4 && y > height / 4 && y < height * 3 / 4;
                boolean diagonal = Math.abs(x - y) < 2;
                matrix.set(x, y, inBox || diagonal ? 230 : 30);
            }
        }
        return matrix;
    }

    public static ImageMatrix fromBufferedImage(BufferedImage image) {
        Objects.requireNonNull(image, "image");
        ImageMatrix matrix = new ImageMatrix(image.getWidth(), image.getHeight());
        for (int y = 0; y < image.getHeight(); y++) {
            for (int x = 0; x < image.getWidth(); x++) {
                int rgb = image.getRGB(x, y);
                int red = (rgb >> 16) & 0xff;
                int green = (rgb >> 8) & 0xff;
                int blue = rgb & 0xff;
                matrix.set(x, y, 0.2126 * red + 0.7152 * green + 0.0722 * blue);
            }
        }
        return matrix;
    }

    public BufferedImage toBufferedImage() {
        BufferedImage image = new BufferedImage(width, height, BufferedImage.TYPE_BYTE_GRAY);
        for (int y = 0; y < height; y++) {
            for (int x = 0; x < width; x++) {
                int gray = clampToByte(values[y][x]);
                int rgb = (gray << 16) | (gray << 8) | gray;
                image.setRGB(x, y, rgb);
            }
        }
        return image;
    }

    private static int clampToByte(double value) {
        return (int) Math.max(0, Math.min(255, Math.round(value)));
    }
}

