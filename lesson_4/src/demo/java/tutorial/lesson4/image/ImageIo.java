package tutorial.lesson4.image;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.imageio.ImageIO;

public final class ImageIo {
    private ImageIo() {
    }

    public static ImageMatrix readGrayscale(Path path) throws IOException {
        return ImageMatrix.fromBufferedImage(ImageIO.read(path.toFile()));
    }

    public static void writeGrayscale(ImageMatrix matrix, Path path) throws IOException {
        Path parent = path.getParent();
        if (parent != null) {
            Files.createDirectories(parent);
        }
        ImageIO.write(matrix.toBufferedImage(), "png", path.toFile());
    }
}
