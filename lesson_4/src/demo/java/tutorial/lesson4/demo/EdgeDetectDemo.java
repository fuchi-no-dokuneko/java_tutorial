package tutorial.lesson4.demo;

import java.io.IOException;
import java.nio.file.Path;
import tutorial.lesson4.image.EdgeDetector;
import tutorial.lesson4.image.ImageIo;
import tutorial.lesson4.image.ImageMatrix;

public final class EdgeDetectDemo {
    private EdgeDetectDemo() {
    }

    public static void main(String[] args) throws IOException {
        Path outputRoot = Path.of(System.getProperty("tutorial.output", "build/out")).resolve("lesson_4");
        ImageMatrix input;
        Path inputPath;

        if (args.length > 0) {
            inputPath = Path.of(args[0]);
            input = ImageIo.readGrayscale(inputPath);
        } else {
            inputPath = outputRoot.resolve("synthetic-input.png");
            input = ImageMatrix.syntheticTestPattern(96, 96);
            ImageIo.writeGrayscale(input, inputPath);
        }

        Path edgePath = outputRoot.resolve("sobel-edges.png");
        ImageMatrix edges = EdgeDetector.sobel(input);
        ImageIo.writeGrayscale(edges, edgePath);

        System.out.println("input: " + inputPath.toAbsolutePath());
        System.out.println("edges: " + edgePath.toAbsolutePath());
    }
}

