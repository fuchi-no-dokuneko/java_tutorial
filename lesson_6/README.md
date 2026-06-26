# Lesson 6: Spring Boot Hello World

This lesson starts a Spring Boot tutorial from the smallest useful web app: a `GET /hello` endpoint that returns JSON. It then extends the hello-world example with query parameters, a JSON `POST`, configuration properties, service-layer validation, error handling, and tests.

The lesson uses Spring Boot `4.1.0`, Java 21, and Maven. Spring Boot's official project page describes Boot as a way to create stand-alone Spring applications with embedded servers and starter dependencies. The official system requirements for Spring Boot 4.1.0 require Java 17 or newer and Maven 3.6.3 or newer.

References:

- [Spring Boot project page](https://spring.io/projects/spring-boot/)
- [Spring Boot system requirements](https://docs.spring.io/spring-boot/system-requirements.html)
- [Spring Boot web reference](https://docs.spring.io/spring-boot/reference/web/index.html)

## 120-Minute Plan

| Minutes | Activity |
| --- | --- |
| 0-10 | Explain what Spring Boot adds to plain Java: application context, auto-configuration, embedded server, starters, and runnable app packaging. |
| 10-25 | Run the exercise stub and the demo. Compare command-line object calls with HTTP JSON calls. |
| 25-45 | Read `SpringHelloApplication`, `HelloController`, and `GreetingConfiguration` to trace how a request reaches a service. |
| 45-65 | Study `GreetingService` as the learner-editable contract. Identify name defaults, whitespace handling, punctuation rules, and max-length validation. |
| 65-95 | Implement `GreetingService.hello`, `normalizeName`, and `normalizePunctuation`. |
| 95-110 | Apply answers and run the Maven verifier. Read each failing test as a Spring Boot behavior requirement. |
| 110-120 | Start the app on local port 8080 and call it with `curl` or a browser. |

## Commands

Run the safe stub exercise:

```bash
scripts/run.sh lesson_6 exercise
```

Run a real embedded server demo that starts on a random port, calls itself, and exits:

```bash
scripts/run.sh lesson_6 demo
```

Apply answers and verify:

```bash
scripts/apply_answers.sh lesson_6
scripts/run.sh lesson_6 verify
scripts/reset_exercises.sh lesson_6
```

Start the real hello app on local port `8080`:

```bash
scripts/serve_spring_hello_8080.sh
```

The default bind address is `0.0.0.0`. To bind only to loopback:

```bash
SERVER_ADDRESS=127.0.0.1 SERVER_PORT=8080 scripts/serve_spring_hello_8080.sh
```

Try these requests:

```bash
curl http://127.0.0.1:8080/
curl 'http://127.0.0.1:8080/hello?name=Ada'
curl 'http://127.0.0.1:8080/hello?name=Linus&punctuation=%3F'
curl -X POST http://127.0.0.1:8080/hello \
  -H 'Content-Type: application/json' \
  -d '{"name":"Grace Hopper","punctuation":"."}'
curl 'http://127.0.0.1:8080/hello?name=Ada&punctuation=%40'
```

## Exercise

Edit:

```text
lesson_6/src/exercise/java/tutorial/lesson6/hello/GreetingService.java
```

Functions to implement:

- `hello`
- `normalizeName`
- `normalizePunctuation`

The lesson compiles before implementation. The stub always returns the classic `Hello, World!` shape. The answer verifier checks defaults, trimming, whitespace collapse, punctuation validation, max-name length, `GET /hello`, `POST /hello`, and HTTP 400 error handling.
