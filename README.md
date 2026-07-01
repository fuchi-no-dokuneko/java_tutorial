# Java Tutorial Demo Space

This repository is a six-lesson Java tutorial for CS graduates who already know another programming language and want a practical, modern Java path. Each lesson is designed as a 120-minute session with runnable demos, function-level exercises, stubs that compile before completion, and answer scripts that can fill or reset exercise files.

## Quick Start

Requirements:

- JDK 21 or newer on `PATH`
- Maven 3.6.3 or newer for the Spring Boot lesson
- Bash for the helper scripts

Run from this directory:

```bash
scripts/compile.sh all
scripts/run.sh lesson_1 demo
scripts/run.sh lesson_1 exercise
scripts/run.sh lesson_2 demo
scripts/run.sh lesson_3 demo
scripts/run.sh lesson_4 demo
scripts/run.sh lesson_5 demo
scripts/run.sh lesson_6 demo
```

The exercises compile and run even before they are solved. Stub implementations are intentionally simple and include TODO comments at function level.

For the full two-hour learner path, open each lesson's `workbook.md`. The workbook is the learner-facing course material; instructor notes are only support material.

## Answer And Reset Flow

Apply all answer files:

```bash
scripts/apply_answers.sh all
scripts/test.sh
```

Verify completed answers against edge-case assertions:

```bash
scripts/verify_answers.sh
```

Reset all exercises back to stubs:

```bash
scripts/reset_exercises.sh all
```

Apply or reset one lesson:

```bash
scripts/apply_answers.sh lesson_2
scripts/reset_exercises.sh lesson_2
```

## Configurable Paths

Edit `tutorial.conf` or point to another config:

```bash
TUTORIAL_CONF=/tmp/java_tutorial.conf scripts/compile.sh all
```

Supported settings:

- `JAVA_BIN`: Java runtime command or absolute path
- `JAVAC_BIN`: Java compiler command or absolute path
- `MAVEN_BIN`: Maven command or absolute path
- `JAVA_RELEASE`: target release passed to `javac --release`
- `BUILD_DIR`: class output directory
- `OUTPUT_DIR`: generated demo output directory

## Lessons

- `lesson_1`: advanced OOP in modern Java with records, sealed interfaces, generics, polymorphism, and composition.
- `lesson_2`: decorator usage across custom wrappers, ordering effects, Java I/O, and functional decorators.
- `lesson_3`: multi-threading with executors, `CompletableFuture`, virtual threads, and shared-state discipline.
- `lesson_4`: a toy image preprocessing library that creates grayscale images, applies convolution, and writes Sobel edge output.
- `lesson_5`: Java `@` annotations, including built-ins, custom annotations, meta-annotations, repeatable annotations, type-use annotations, package/record/type-parameter targets, decorator-style metadata, and getter/setter-style metadata.
- `lesson_6`: Spring Boot hello-world with Maven, `@SpringBootApplication`, `@RestController`, query parameters, JSON POST, configuration properties, service validation, HTTP 400 error handling, and tests.

Open `cf_page.html` in a browser for a single course page that explains the complete path.

## Learner Workbooks

- `lesson_1/workbook.md`: advanced OOP plus pricing-rule edge cases.
- `lesson_2/workbook.md`: decorator wrapper order, side effects, and composition.
- `lesson_3/workbook.md`: concurrency, deterministic aggregation, and stop-word edge cases.
- `lesson_4/workbook.md`: pixel math, clamping, normalization, sampling, and Sobel edge cases.
- `lesson_5/workbook.md`: all major Java `@` annotation use cases and reflection drills.
- `lesson_6/workbook.md`: Spring Boot hello-world, request routing, JSON responses, configuration, service tests, and local port 8080 serving.

Start the Spring Boot hello app locally:

```bash
scripts/serve_spring_hello_8080.sh
```

It binds to `0.0.0.0:8080` by default and can be overridden with `SERVER_ADDRESS` and `SERVER_PORT`.

Supporting delivery docs live under `docs/`.

Start with [docs/learner_setup.md](docs/learner_setup.md), then use [docs/edge_case_catalog.md](docs/edge_case_catalog.md) as a checklist while working through the lessons.

## Directory Contract

Each lesson uses the same exercise structure:

- `src/demo/java`: runnable instructor/demo code
- `src/exercise/java`: learner-editable exercises, initially copied from stubs
- `stubs/java`: reset source for exercises
- `answers/java`: completed answer source for exercises
- `playground`: scratch area for extra experiments

Lesson 6 is Maven-backed, so it also includes `pom.xml`, `src/exercise/resources`, and `src/test/java`.

## Credits

See [CREDITS.md](CREDITS.md) for Java, Spring Boot, Maven, and algorithm references.
