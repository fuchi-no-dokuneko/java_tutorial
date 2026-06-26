# Learner Workbook: Lesson 6 Spring Boot Hello World

This workbook is designed to take about two hours. The goal is to understand the first Spring Boot path from `main` to HTTP request to JSON response, while still practicing normal Java service design.

## What You Should Understand By The End

- `@SpringBootApplication` marks the class Spring Boot starts from.
- `SpringApplication.run(...)` creates the application context and starts the embedded web server.
- `spring-boot-starter-web` brings in Spring MVC, JSON handling, and an embedded server.
- `@RestController` turns return values into HTTP response bodies.
- `@GetMapping` and `@PostMapping` map Java methods to HTTP routes.
- `@RequestParam` reads query-string values.
- `@RequestBody` reads JSON request bodies.
- `@ConfigurationProperties` binds values from `application.properties`.
- `@Bean` tells Spring how to construct an object it should manage.
- Service logic should be testable without starting the web server.
- Controller tests should prove the route, status code, and JSON shape.

## 0-10 Minutes: Boot Mental Model

Plain Java starts with:

```java
public static void main(String[] args)
```

Spring Boot still starts there, but `SpringApplication.run` does extra work:

- scans for Spring-managed classes
- creates a dependency-injection container
- applies auto-configuration
- starts an embedded web server for web apps
- routes HTTP requests to controller methods

Open `pom.xml`. Find:

- `spring-boot-starter-parent`
- `spring-boot-starter-web`
- `spring-boot-starter-test`
- `src/exercise/java` as the Maven source directory

## 10-25 Minutes: Run The Stub And Demo

Run:

```bash
scripts/reset_exercises.sh lesson_6
scripts/run.sh lesson_6 exercise
scripts/run.sh lesson_6 demo
```

The exercise runner calls Java objects directly. The demo starts a real embedded server on a random port, sends HTTP requests to it, prints the JSON, and shuts down.

Write down the difference between:

- calling `GreetingService.hello(...)` directly
- calling `/hello?name=Ada`
- posting JSON to `/hello`

## 25-45 Minutes: Trace A Request

Open these files in order:

- `SpringHelloApplication.java`
- `GreetingConfiguration.java`
- `HelloController.java`
- `GreetingService.java`
- `GreetingResponse.java`
- `GreetingRequest.java`
- `ApiExceptionHandler.java`

Trace this request:

```text
GET /hello?name=Ada&punctuation=.
```

Answer these questions:

- Which class starts the app?
- Which method receives `/hello`?
- Which annotation reads `name` from the query string?
- Which object builds the actual greeting?
- Which record becomes JSON?
- Where would an invalid punctuation error become HTTP 400?

## 45-65 Minutes: Define The Service Contract

`GreetingService` is the exercise file. Its rules are intentionally small:

- Missing, null, blank, or whitespace-only names use the configured default name.
- Extra internal whitespace collapses to one space.
- Names longer than `tutorial.greeting.max-name-length` are rejected.
- Missing or blank punctuation uses `!`.
- Allowed punctuation is only `!`, `?`, or `.`.
- The response message is `<prefix>, <name><punctuation>`.

Examples:

| Input | Expected message |
| --- | --- |
| `name=""`, `punctuation=""` | `Hello, World!` |
| `name="Ada"`, `punctuation="?"` | `Hello, Ada?` |
| `name="  Grace   Hopper  "`, `punctuation="."` | `Hello, Grace Hopper.` |
| `name="Ada"`, `punctuation="@"` | HTTP 400 through the controller |

## 65-95 Minutes: Implement In Rounds

Edit `GreetingService.java`.

Round 1: `normalizeName`

- Convert null to blank.
- Trim leading and trailing whitespace.
- Collapse repeated whitespace with `replaceAll("\\s+", " ")`.
- Use `properties.defaultName()` when the result is blank.
- Reject names longer than `properties.maxNameLength()`.

Round 2: `normalizePunctuation`

- Convert null or blank punctuation to `!`.
- Trim punctuation.
- Accept only `!`, `?`, and `.`.
- Throw `IllegalArgumentException` for anything else.

Round 3: `hello`

- Call both normalize functions first.
- Build `new GreetingResponse(...)`.
- Use `properties.prefix()` instead of hard-coding `Hello`.

Run after each round:

```bash
scripts/run.sh lesson_6 exercise
```

## 95-110 Minutes: Verify

Run:

```bash
scripts/apply_answers.sh lesson_6
scripts/run.sh lesson_6 verify
scripts/reset_exercises.sh lesson_6
```

The verifier is a Maven test suite. Read test names as requirements:

- `buildsDefaultGreetingWhenNameIsMissing`
- `trimsAndCollapsesNameWhitespace`
- `acceptsQuestionMarkPunctuation`
- `rejectsUnsupportedPunctuation`
- `rejectsNamesLongerThanConfigurationAllows`
- `getHelloEndpointReturnsJsonGreeting`
- `postHelloEndpointUsesSameServiceRules`
- `badPunctuationReturnsHttpBadRequest`
- `simpleHealthEndpointReturnsUp`

## 110-120 Minutes: Run On Port 8080

Start the app:

```bash
scripts/serve_spring_hello_8080.sh
```

In another terminal:

```bash
curl http://127.0.0.1:8080/
curl 'http://127.0.0.1:8080/hello?name=Ada'
curl 'http://127.0.0.1:8080/hello?name=Linus&punctuation=%3F'
curl -X POST http://127.0.0.1:8080/hello \
  -H 'Content-Type: application/json' \
  -d '{"name":"Grace Hopper","punctuation":"."}'
curl 'http://127.0.0.1:8080/hello?name=Ada&punctuation=%40'
```

Stop the app with `Ctrl+C`.

## Edge-Case Drill

Before leaving the lesson, predict each result:

- `GET /hello`
- `GET /hello?name=%20%20`
- `GET /hello?name=Alan%20%20%20Turing`
- `GET /hello?punctuation=.`
- `GET /hello?punctuation=%3F`
- `GET /hello?punctuation=!!`
- `GET /hello?name=` followed by 41 letters
- `POST /hello` with `{}` as the body
- `POST /hello` with `{"name":null,"punctuation":null}`

Then run the request and compare.
