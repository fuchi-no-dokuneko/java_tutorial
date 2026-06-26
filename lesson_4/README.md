# Lesson 4: Toy Edge Detect Image Preprocess Library

This lesson builds a small Java library around image preprocessing, convolution, and Sobel edge detection.

## 120-Minute Plan

| Minutes | Activity |
| --- | --- |
| 0-10 | Frame images as matrices and compare Java arrays with array libraries in other ecosystems. |
| 10-30 | Run `scripts/run.sh lesson_4 demo` and inspect generated PNG files under `build/out/lesson_4`. |
| 30-50 | Read `ImageMatrix`, `Convolution`, and `EdgeDetector`. |
| 50-70 | Discuss bounds handling, clamping, grayscale conversion, and kernel design. |
| 70-100 | Implement pixel math exercise functions. |
| 100-115 | Apply answers and compare numerical choices. |
| 115-120 | Sketch a library API change, such as adding blur before edge detection. |

## Exercise

Use `workbook.md` for the full two-hour learner path. It includes image tracing, numeric implementation rounds, and boundary edge cases.

Edit `src/exercise/java/tutorial/lesson4/exercise/PixelMath.java`.

Functions to implement:

- `clamp`
- `invertGray`
- `threshold`
- `luma`
- `packGray`
- `normalizeToByte`
- `blend`
- `sobelMagnitude`
- `sampleClamped`
- `mean3x3`

The toy library itself is runnable independent of the exercise answers.

After applying answers, run `scripts/run.sh lesson_4 verify` to check byte validation, luma math, packed pixels, normalization, blending, Sobel clamping, rectangular image validation, and boundary sampling.
