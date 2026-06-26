# Instructor Notes: Lesson 6 Spring Boot Hello World

## Teaching Goal

This is the first framework lesson. Keep the frame tight: Spring Boot does not replace Java fundamentals. It wires Java objects together, starts infrastructure, and maps external requests onto ordinary methods.

## Key Teaching Points

- `pom.xml` is part of the lesson. Learners should see how starter dependencies enter the project.
- `SpringHelloApplication.main` is still plain Java's entry point.
- `@RestController` is a routing adapter, not the place for business rules.
- `GreetingService` is deliberately testable without Spring.
- The controller returns records; Jackson converts those records to JSON.
- `ApiExceptionHandler` keeps error translation separate from greeting logic.
- `scripts/run.sh lesson_6 demo` starts a real server on a random port, so it is safe during workshops.
- `scripts/serve_spring_hello_8080.sh` is the manual local server path and binds to `0.0.0.0` by default.

## Suggested Live Flow

1. Run `scripts/run.sh lesson_6 exercise` and point out that no web server is required to call service code.
2. Run `scripts/run.sh lesson_6 demo` and point out the JSON response bodies.
3. Open `SpringHelloApplication` and explain the Boot startup boundary.
4. Open `HelloController` and trace only one route first: `GET /hello`.
5. Open `GreetingService` and ask learners what edge cases are missing from the stub.
6. Implement `normalizeName` live if the class needs one example.
7. Let learners implement `normalizePunctuation` and `hello`.
8. Apply answers and run `scripts/run.sh lesson_6 verify`.
9. Start `scripts/serve_spring_hello_8080.sh` and make real `curl` requests.

## Common Confusions

- Learners may think annotations execute by themselves. Clarify that Spring scans annotations and builds behavior from metadata.
- Learners may put validation in the controller. Accept it as a discussion point, then show why one service rule can support both GET and POST.
- Learners may expect `@RequestParam(defaultValue = "!")` to solve all defaults. It handles absent query params, but service defaults still matter for direct calls and JSON requests.
- Learners may ask why this lesson uses Maven when earlier lessons use `javac`. Spring dependencies require a build tool to resolve libraries and run tests consistently.

## Extension Prompts

- Add `GET /hello/{name}` with `@PathVariable`.
- Add a `tutorial.greeting.prefix=Ahoy` override and verify the message changes.
- Add `GET /goodbye` using the same service pattern.
- Add Actuator and compare `/health/simple` with `/actuator/health`.
- Add a second test that proves unsupported punctuation returns HTTP 400 for `POST /hello`.

## Rescue Prompts

- If the app does not start, run `scripts/run.sh lesson_6 exercise` first to isolate Java service behavior.
- If port 8080 is already used, run `SERVER_PORT=8081 scripts/serve_spring_hello_8080.sh`.
- If tests fail, read the test method name and fix only the behavior it describes.
- If JSON output is surprising, inspect the record component names; those become JSON field names.
