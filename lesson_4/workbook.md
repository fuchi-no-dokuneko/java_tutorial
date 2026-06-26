# Learner Workbook: Lesson 4 Toy Edge Detect Image Library

This workbook is designed to take about two hours. The goal is to understand Java library structure and image preprocessing through small numeric functions.

## What You Should Understand By The End

- How a grayscale image can be represented as a matrix.
- Why image code clamps values to `0..255`.
- How RGB channels are packed into an integer.
- How a convolution kernel samples neighboring pixels.
- How Sobel edge magnitude combines horizontal and vertical gradients.
- How boundary handling changes results at image edges.

## 0-15 Minutes: Generate Images

Run:

```bash
scripts/reset_exercises.sh lesson_4
scripts/run.sh lesson_4 demo
scripts/run.sh lesson_4 exercise
```

Open:

```text
build/out/lesson_4/synthetic-input.png
build/out/lesson_4/sobel-edges.png
```

Write down what changed between the input and edge output.

## 15-35 Minutes: Trace The Library

Open `src/demo/java/tutorial/lesson4/demo/EdgeDetectDemo.java`.

Trace:

1. Input image creation or loading
2. Grayscale representation
3. Sobel edge detection
4. Output writing

Then open:

- `ImageMatrix.java`
- `Kernel.java`
- `Convolution.java`
- `EdgeDetector.java`

For `ImageMatrix`, pay attention to the difference between `(x, y)` coordinates and `values[y][x]` storage.

## 35-50 Minutes: Read The Exercise API

Open `src/exercise/java/tutorial/lesson4/exercise/PixelMath.java`.

Group functions by skill:

- Bounds and byte validation: `clamp`, `invertGray`, `threshold`
- Color conversion: `luma`, `packGray`
- Range conversion: `normalizeToByte`, `blend`
- Edge math: `sobelMagnitude`
- Image boundary handling: `sampleClamped`, `mean3x3`

Before editing, write expected outputs for at least four functions.

## 50-95 Minutes: Implement In Rounds

Round 1:

- Implement `clamp`.
- Validate `min <= max`.

Round 2:

- Implement `invertGray` and `threshold`.
- Validate all gray values are bytes.

Round 3:

- Implement `luma`.
- Extract red, green, and blue using bit shifts and masks.

Round 4:

- Implement `packGray`.
- Return an opaque ARGB integer.

Round 5:

- Implement `normalizeToByte`.
- Values below range map to `0`; values above range map to `255`.

Round 6:

- Implement `blend`.
- Test alpha `0`, `0.25`, `0.5`, `1`, and invalid values.

Round 7:

- Implement `sobelMagnitude`.
- Clamp large gradient magnitudes to `255`.

Round 8:

- Implement `sampleClamped`.
- Validate non-empty rectangular images.

Round 9:

- Implement `mean3x3`.
- At corners, use clamped sampling rather than skipping missing neighbors.

## 95-110 Minutes: Verify Answers

Run:

```bash
scripts/apply_answers.sh lesson_4
scripts/run.sh lesson_4 verify
scripts/run.sh lesson_4 demo
scripts/reset_exercises.sh lesson_4
```

The verifier checks numerical edge cases that are easy to miss by visual inspection alone.

## 110-120 Minutes: Edge-Case Drill

Try these cases:

- Clamp with equal min and max
- Threshold exactly equal to cutoff
- Pure red, green, blue, black, and white luma
- Normalize a value below and above range
- Blend with alpha `0`, `1`, and invalid values
- Sample outside each image corner
- Run `mean3x3` on a one-pixel image

Reset when done:

```bash
scripts/reset_exercises.sh lesson_4
```

