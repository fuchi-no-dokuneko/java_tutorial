package tutorial.lesson4.exercise;

public final class PixelMath {
    private PixelMath() {
    }

    public static int clamp(int value, int min, int max) {
        // TODO: Return value constrained to the inclusive range [min, max].
        // Validate min <= max. The placeholder keeps the exercise compilable.
        return value;
    }

    public static int invertGray(int gray) {
        // TODO: Validate gray is in [0, 255], then return its inverse.
        return gray;
    }

    public static int threshold(int gray, int cutoff) {
        // TODO: Validate both inputs are in [0, 255]. Return 255 when gray >= cutoff, otherwise 0.
        return gray;
    }

    public static int luma(int rgb) {
        // TODO: Extract red, green, and blue channels from 0xRRGGBB and return
        // rounded Rec. 709 luma: 0.2126 R + 0.7152 G + 0.0722 B.
        return 0;
    }

    public static int packGray(int gray) {
        // TODO: Validate gray is in [0, 255], then return an opaque ARGB integer 0xffRRGGBB.
        return gray;
    }

    public static int normalizeToByte(double value, double min, double max) {
        // TODO: Validate min < max. Map min to 0, max to 255, clamp outside values,
        // and round intermediate values to the nearest integer.
        return 0;
    }

    public static int blend(int leftGray, int rightGray, double alpha) {
        // TODO: Validate gray inputs are bytes and alpha is in [0, 1].
        // Return round(left * (1 - alpha) + right * alpha).
        return leftGray;
    }

    public static int sobelMagnitude(int gx, int gy) {
        // TODO: Return round(sqrt(gx*gx + gy*gy)) clamped to [0, 255].
        return 0;
    }

    public static int sampleClamped(int[][] image, int x, int y) {
        // TODO: Validate image is non-empty and rectangular, then clamp x/y to image bounds.
        return 0;
    }

    public static int mean3x3(int[][] image, int centerX, int centerY) {
        // TODO: Average a 3x3 neighborhood around center using sampleClamped at boundaries.
        return sampleClamped(image, centerX, centerY);
    }
}
