# Instructor Notes: Lesson 4 Toy Edge Detect Image Preprocess Library

## Session Goal

Teach Java library organization through a small image preprocessing library. Learners should understand package layout, matrix-style data structures, grayscale conversion, convolution kernels, Sobel edge detection, file I/O, and numerical helper functions.

## Learning Outcomes

By the end of 120 minutes, learners should be able to:

- Explain how `BufferedImage` data becomes a grayscale matrix.
- Trace a convolution kernel across an image.
- Explain clamping, boundary handling, and Sobel magnitude.
- Run a Java program that writes generated PNG output.
- Implement reusable pixel math helpers.

## Before Class

Run:

```bash
scripts/reset_exercises.sh lesson_4
scripts/run.sh lesson_4 demo
scripts/run.sh lesson_4 exercise
```

Open the generated files:

- `build/out/lesson_4/synthetic-input.png`
- `build/out/lesson_4/sobel-edges.png`

Know the key files:

- `src/demo/java/tutorial/lesson4/demo/EdgeDetectDemo.java`
- `src/demo/java/tutorial/lesson4/image/ImageMatrix.java`
- `src/demo/java/tutorial/lesson4/image/Convolution.java`
- `src/demo/java/tutorial/lesson4/image/EdgeDetector.java`
- `src/exercise/java/tutorial/lesson4/exercise/PixelMath.java`

## Minute-By-Minute Plan

| Time | Segment | Instructor Moves |
| --- | --- | --- |
| 0-10 | Orientation | Ask learners how images are represented in tools they know. Establish pixels as numeric samples. |
| 10-25 | Run the demo | Run `scripts/run.sh lesson_4 demo` and open the generated PNG files. |
| 25-40 | Entry point reading | Open `EdgeDetectDemo.java`. Trace input selection, output paths, and library calls. |
| 40-58 | Image matrix | Open `ImageMatrix.java`. Explain width, height, row-major storage, grayscale conversion, and clamped sampling. |
| 58-75 | Convolution | Open `Kernel.java` and `Convolution.java`. Trace one 3x3 sample by hand. |
| 75-88 | Sobel | Open `EdgeDetector.java`. Explain blur, horizontal gradient, vertical gradient, and magnitude. |
| 88-105 | Exercise work | Learners implement the staged pixel-math and boundary-handling lab from `workbook.md`. |
| 105-115 | Solution compare | Apply answers, run the exercise, and discuss rounding choices. |
| 115-120 | Extension | Ask learners where they would add thresholding, blur strength, or command-line options. |

## Teaching Script

Start with:

"This is a toy library, not a full image framework. That is intentional. The smaller surface lets us see Java package design and numeric processing without extra dependencies."

For `ImageMatrix`:

- The class owns `double[][] values`.
- Coordinates are `(x, y)`, while the array is indexed `[y][x]`.
- `getClamped` handles edges by repeating border pixels.
- `toBufferedImage` clamps numeric values into displayable byte range.

Checkpoint question:

"What bug would appear if we indexed `values[x][y]` instead?"

For convolution:

Explain that every output pixel is a weighted sum of neighboring input pixels. The kernel is centered over the current pixel. Boundary handling matters because the kernel extends past the image edge.

For Sobel:

- `sobelX` responds to vertical edges.
- `sobelY` responds to horizontal edges.
- `Math.hypot(gx, gy)` combines gradient components safely.
- The output is clamped because images need a finite display range.

## Exercise Facilitation

Learners edit `PixelMath.java`.

Recommended order:

1. Implement `clamp` and validation.
2. Implement byte helpers such as `invertGray` and `threshold`.
3. Implement `luma` by extracting `red`, `green`, and `blue`.
4. Implement `packGray`, `normalizeToByte`, and `blend`.
5. Implement `sobelMagnitude` using `Math.hypot`.
6. Implement `sampleClamped` and `mean3x3`.

Hints:

- "Use bit shifts and masks: red is `(rgb >> 16) & 0xff`."
- "Round luma before returning."
- "Clamp all display values to `0..255`."
- "Validation belongs in helpers because callers will reuse them."

## Expected Answer Behavior

After applying answers:

```bash
scripts/apply_answers.sh lesson_4
scripts/run.sh lesson_4 verify
scripts/run.sh lesson_4 demo
```

Expected important lines:

```text
lesson_4 answers verified
```

The demo should also write:

```text
build/out/lesson_4/synthetic-input.png
build/out/lesson_4/sobel-edges.png
```

## Common Mistakes

- Forgetting that RGB channels are packed into one integer.
- Returning a negative or above-255 grayscale value.
- Confusing x/y coordinates with row/column array indices.
- Using `gx * gx + gy * gy` without considering overflow for larger values.
- Writing image output before creating the parent directory.

## Discussion Prompts

- Should `ImageMatrix` store `double`, `int`, or `byte` values?
- Should kernels normalize themselves?
- Should boundary strategy be configurable?
- How would you test image code without visually inspecting every PNG?
- Where would a command-line API belong if this became a real library?

## Extension Challenge

Ask learners to add a threshold step that turns edge magnitudes above 100 white and everything else black. Then ask whether thresholding should be part of `EdgeDetector.sobel`, a separate preprocessing function, or a caller option.
