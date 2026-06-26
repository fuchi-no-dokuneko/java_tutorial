package tutorial.lesson4.exercise;

public final class ExerciseRunner {
    private ExerciseRunner() {
    }

    public static void main(String[] args) {
        int[][] tinyImage = {
                {10, 20, 30},
                {40, 50, 60},
                {70, 80, 90}
        };

        System.out.println("clamp 300 to byte: " + PixelMath.clamp(300, 0, 255));
        System.out.println("invert 20: " + PixelMath.invertGray(20));
        System.out.println("threshold 127 at 128: " + PixelMath.threshold(127, 128));
        System.out.println("luma of orange: " + PixelMath.luma(0xff8800));
        System.out.println("packed gray 128: " + Integer.toHexString(PixelMath.packGray(128)));
        System.out.println("normalized midpoint: " + PixelMath.normalizeToByte(5.0, 0.0, 10.0));
        System.out.println("blend 0 and 255 at 0.25: " + PixelMath.blend(0, 255, 0.25));
        System.out.println("sobel magnitude: " + PixelMath.sobelMagnitude(120, 200));
        System.out.println("sample outside image: " + PixelMath.sampleClamped(tinyImage, -3, 99));
        System.out.println("mean at corner: " + PixelMath.mean3x3(tinyImage, 0, 0));
    }
}
