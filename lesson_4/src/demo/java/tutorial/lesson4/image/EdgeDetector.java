package tutorial.lesson4.image;

public final class EdgeDetector {
    private EdgeDetector() {
    }

    public static ImageMatrix sobel(ImageMatrix input) {
        ImageMatrix blurred = Convolution.apply(input, Kernel.boxBlur3());
        ImageMatrix gx = Convolution.apply(blurred, Kernel.sobelX());
        ImageMatrix gy = Convolution.apply(blurred, Kernel.sobelY());
        ImageMatrix output = new ImageMatrix(input.width(), input.height());

        for (int y = 0; y < input.height(); y++) {
            for (int x = 0; x < input.width(); x++) {
                double magnitude = Math.hypot(gx.get(x, y), gy.get(x, y));
                output.set(x, y, Math.min(255, magnitude));
            }
        }
        return output;
    }
}

