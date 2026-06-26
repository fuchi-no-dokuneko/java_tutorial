package tutorial.lesson4.exercise;

public final class AnswerVerifier {
    private AnswerVerifier() {
    }

    public static void main(String[] args) {
        int[][] image = {
                {10, 20, 30},
                {40, 50, 60},
                {70, 80, 90}
        };

        expectEquals(255, PixelMath.clamp(300, 0, 255), "clamp upper bound");
        expectEquals(0, PixelMath.clamp(-3, 0, 255), "clamp lower bound");
        expectEquals(5, PixelMath.clamp(5, 5, 5), "clamp equal bounds");
        expectEquals(255, PixelMath.invertGray(0), "invert black");
        expectEquals(0, PixelMath.invertGray(255), "invert white");
        expectEquals(155, PixelMath.invertGray(100), "invert middle gray");
        expectEquals(255, PixelMath.threshold(128, 128), "threshold includes cutoff");
        expectEquals(0, PixelMath.threshold(127, 128), "threshold excludes below cutoff");
        expectEquals(151, PixelMath.luma(0xff8800), "luma uses Rec. 709 weights");
        expectEquals(0xff808080, PixelMath.packGray(128), "packGray creates opaque ARGB");
        expectEquals(0, PixelMath.normalizeToByte(-5.0, 0.0, 10.0), "normalize clamps below range");
        expectEquals(128, PixelMath.normalizeToByte(5.0, 0.0, 10.0), "normalize maps midpoint");
        expectEquals(255, PixelMath.normalizeToByte(20.0, 0.0, 10.0), "normalize clamps above range");
        expectEquals(64, PixelMath.blend(0, 255, 0.25), "blend rounds weighted average");
        expectEquals(233, PixelMath.sobelMagnitude(120, 200), "sobel magnitude normal case");
        expectEquals(255, PixelMath.sobelMagnitude(300, 300), "sobel magnitude clamps high values");
        expectEquals(70, PixelMath.sampleClamped(image, -3, 99), "sampleClamped clamps both coordinates");
        expectEquals(50, PixelMath.sampleClamped(image, 1, 1), "sampleClamped reads center");
        expectEquals(23, PixelMath.mean3x3(image, 0, 0), "mean3x3 handles corner with clamped sampling");
        expectEquals(50, PixelMath.mean3x3(image, 1, 1), "mean3x3 handles center");

        expectThrows(() -> PixelMath.clamp(1, 10, 0), "invalid clamp range rejected");
        expectThrows(() -> PixelMath.invertGray(-1), "negative gray rejected");
        expectThrows(() -> PixelMath.threshold(0, 300), "invalid cutoff rejected");
        expectThrows(() -> PixelMath.packGray(256), "invalid pack gray rejected");
        expectThrows(() -> PixelMath.normalizeToByte(5.0, 10.0, 10.0), "invalid normalize range rejected");
        expectThrows(() -> PixelMath.blend(0, 255, 1.1), "invalid alpha rejected");
        expectThrows(() -> PixelMath.sampleClamped(new int[][] {}, 0, 0), "empty image rejected");
        expectThrows(() -> PixelMath.sampleClamped(new int[][] {{1}, {2, 3}}, 0, 0), "ragged image rejected");

        System.out.println("lesson_4 answers verified");
    }

    private static void expectEquals(int expected, int actual, String label) {
        if (expected != actual) {
            throw new AssertionError(label + ": expected " + expected + " but got " + actual);
        }
    }

    private static void expectThrows(Runnable action, String label) {
        try {
            action.run();
        } catch (IllegalArgumentException expected) {
            return;
        }
        throw new AssertionError(label + ": expected IllegalArgumentException");
    }
}
