package tutorial.lesson4.exercise;

public final class PixelMath {
    private PixelMath() {
    }

    public static int clamp(int value, int min, int max) {
        if (min > max) {
            throw new IllegalArgumentException("min must be <= max");
        }
        return Math.max(min, Math.min(max, value));
    }

    public static int invertGray(int gray) {
        requireByte(gray, "gray");
        return 255 - gray;
    }

    public static int threshold(int gray, int cutoff) {
        requireByte(gray, "gray");
        requireByte(cutoff, "cutoff");
        return gray >= cutoff ? 255 : 0;
    }

    public static int luma(int rgb) {
        int red = (rgb >> 16) & 0xff;
        int green = (rgb >> 8) & 0xff;
        int blue = rgb & 0xff;
        return clamp((int) Math.round(0.2126 * red + 0.7152 * green + 0.0722 * blue), 0, 255);
    }

    public static int packGray(int gray) {
        requireByte(gray, "gray");
        return 0xff000000 | (gray << 16) | (gray << 8) | gray;
    }

    public static int normalizeToByte(double value, double min, double max) {
        if (!(min < max)) {
            throw new IllegalArgumentException("min must be < max");
        }
        if (value <= min) {
            return 0;
        }
        if (value >= max) {
            return 255;
        }
        return clamp((int) Math.round((value - min) * 255.0 / (max - min)), 0, 255);
    }

    public static int blend(int leftGray, int rightGray, double alpha) {
        requireByte(leftGray, "leftGray");
        requireByte(rightGray, "rightGray");
        if (alpha < 0.0 || alpha > 1.0) {
            throw new IllegalArgumentException("alpha must be in [0, 1]");
        }
        return clamp((int) Math.round(leftGray * (1.0 - alpha) + rightGray * alpha), 0, 255);
    }

    public static int sobelMagnitude(int gx, int gy) {
        return clamp((int) Math.round(Math.hypot(gx, gy)), 0, 255);
    }

    public static int sampleClamped(int[][] image, int x, int y) {
        validateImage(image);
        int safeY = clamp(y, 0, image.length - 1);
        int safeX = clamp(x, 0, image[0].length - 1);
        return image[safeY][safeX];
    }

    public static int mean3x3(int[][] image, int centerX, int centerY) {
        validateImage(image);
        int sum = 0;
        for (int y = centerY - 1; y <= centerY + 1; y++) {
            for (int x = centerX - 1; x <= centerX + 1; x++) {
                sum += sampleClamped(image, x, y);
            }
        }
        return (int) Math.round(sum / 9.0);
    }

    private static void requireByte(int value, String name) {
        if (value < 0 || value > 255) {
            throw new IllegalArgumentException(name + " must be in [0, 255]");
        }
    }

    private static void validateImage(int[][] image) {
        if (image == null || image.length == 0 || image[0] == null || image[0].length == 0) {
            throw new IllegalArgumentException("image must be non-empty");
        }
        int width = image[0].length;
        for (int[] row : image) {
            if (row == null || row.length != width) {
                throw new IllegalArgumentException("image must be rectangular");
            }
        }
    }
}
