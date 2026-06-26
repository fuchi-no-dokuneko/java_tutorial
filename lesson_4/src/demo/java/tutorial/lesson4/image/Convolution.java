package tutorial.lesson4.image;

public final class Convolution {
    private Convolution() {
    }

    public static ImageMatrix apply(ImageMatrix input, Kernel kernel) {
        ImageMatrix output = new ImageMatrix(input.width(), input.height());
        int radiusX = kernel.width() / 2;
        int radiusY = kernel.height() / 2;

        for (int y = 0; y < input.height(); y++) {
            for (int x = 0; x < input.width(); x++) {
                double sum = 0.0;
                for (int ky = 0; ky < kernel.height(); ky++) {
                    for (int kx = 0; kx < kernel.width(); kx++) {
                        int sampleX = x + kx - radiusX;
                        int sampleY = y + ky - radiusY;
                        sum += input.getClamped(sampleX, sampleY) * kernel.at(kx, ky);
                    }
                }
                output.set(x, y, sum);
            }
        }
        return output;
    }
}

