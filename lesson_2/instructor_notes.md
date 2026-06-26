# Instructor Notes: Lesson 2 Decorator Usage

## Session Goal

Teach decorators as object composition: behavior is added by wrapping an object that satisfies the same contract. Learners should be able to trace wrapper order, implement custom decorators, recognize Java I/O decorators, and compare object decorators with functional decorators.

## Learning Outcomes

By the end of 120 minutes, learners should be able to:

- Explain the difference between inheritance and wrapping.
- Trace a call through nested decorators in the order Java actually executes it.
- Implement decorators around a `NotificationChannel` interface.
- Explain why wrapper order can change output and side effects.
- Recognize decorator patterns in Java standard library I/O.

## Before Class

Run:

```bash
scripts/reset_exercises.sh lesson_2
scripts/run.sh lesson_2 demo
scripts/run.sh lesson_2 exercise
```

Know the key files:

- `src/demo/java/tutorial/lesson2/demo/DecoratorDemo.java`
- `src/demo/java/tutorial/lesson2/demo/TextProcessorDecorator.java`
- `src/demo/java/tutorial/lesson2/demo/MetricsDecorator.java`
- `src/exercise/java/tutorial/lesson2/exercise/NotificationDecorators.java`

## Minute-By-Minute Plan

| Time | Segment | Instructor Moves |
| --- | --- | --- |
| 0-10 | Orientation | Ask where learners have seen middleware, interceptors, wrappers, or higher-order functions. Map those to decorators. |
| 10-22 | Run the demo | Run `scripts/run.sh lesson_2 demo`. Ask learners which part of the output proves wrappers are stacked. |
| 22-38 | Interface and base object | Open `TextProcessor.java` and `PlainTextProcessor.java`. Explain the common contract. |
| 38-55 | Decorator classes | Open `TextProcessorDecorator`, `TrimDecorator`, `LowercaseDecorator`, `ProfanityMaskDecorator`, and `MetricsDecorator`. Trace one input. |
| 55-68 | Standard library example | Revisit the `BufferedReader -> InputStreamReader -> ByteArrayInputStream` chain in `DecoratorDemo`. Discuss resource ownership. |
| 68-78 | Wrapper ordering | Ask learners to predict output if `ProfanityMaskDecorator` runs before `LowercaseDecorator`. |
| 78-100 | Exercise work | Learners implement the staged decorator lab from `workbook.md`, including transform, audit, blocklist, counting, truncation, and composition. |
| 100-112 | Solution compare | Apply answers and compare side-effect order. |
| 112-118 | Design discussion | When should decorators become an explicit pipeline list? When are nested constructors too hard to read? |
| 118-120 | Recap | Summarize contract preservation, wrapper order, and side effects. |

## Teaching Script

Use this framing:

"A decorator implements the same interface as the object it wraps. That lets callers keep using the same type while behavior accumulates around the base object."

Draw this call stack:

```text
caller
  -> MetricsDecorator
      -> ProfanityMaskDecorator
          -> LowercaseDecorator
              -> TrimDecorator
                  -> PlainTextProcessor
```

Then explain the subtlety:

"The call enters from the outside, but each decorator chooses whether to transform before delegation, after delegation, or both. That is why order matters."

For the Java I/O example:

- `ByteArrayInputStream` supplies bytes.
- `InputStreamReader` decodes bytes into characters.
- `BufferedReader` adds efficient line reading.

This gives learners a standard-library anchor for the same pattern used in the custom demo.

## Exercise Facilitation

Learners edit `NotificationDecorators.java`.

Recommended order:

1. Implement `withPrefix` because it is pure transformation before delegation.
2. Implement `withSuffix` and `withMessageTransform`.
3. Implement `withRateLimitNote` because it transforms after delegation.
4. Implement `withAuditTrail` because it adds side effects before delegation.
5. Implement `withBlocklist`, `withTruncation`, `withCounting`, and `compose`.

Hints to give:

- "Each method should return a new `NotificationChannel`."
- "A lambda can implement a functional interface."
- "Preserve the same `userId` unless the TODO says otherwise."
- "Audit should record the original message before prefixing because of where it is placed in the exercise runner."

## Expected Answer Behavior

After applying answers:

```bash
scripts/apply_answers.sh lesson_2
scripts/run.sh lesson_2 verify
```

Expected important lines:

```text
lesson_2 answers verified
```

## Common Mistakes

- Returning `base.send(...)` immediately instead of returning a new channel.
- Changing `userId` when only the message should change.
- Recording audit after delegation and accidentally logging transformed output.
- Mutating `prefix` or storing unnecessary state.
- Assuming decorators must be classes; lambdas are valid for functional interfaces.

## Discussion Prompts

- Should decorators log before or after failures?
- Should wrapper order be configured manually or through a builder?
- When does inheritance solve the problem more directly?
- Can too many decorators hide behavior from readers?
- How do web middleware stacks relate to this example?

## Extension Challenge

Ask learners to write a `withRedaction` decorator that replaces email addresses with `[redacted]`. Have them decide whether redaction should happen before audit, after audit, or both. The answer depends on whether audit logs are allowed to contain sensitive data.
