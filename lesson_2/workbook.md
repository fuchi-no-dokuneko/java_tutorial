# Learner Workbook: Lesson 2 Decorator Usage

This workbook is designed to take about two hours. The goal is to understand wrapper behavior deeply enough that you can predict output before running code.

## What You Should Understand By The End

- A decorator implements the same interface as the object it wraps.
- A decorator can transform before delegation, after delegation, or both.
- Wrapper order changes behavior.
- Side effects such as audit logs and counters must be placed deliberately.
- Java lambdas can implement single-method interfaces.

## 0-15 Minutes: Run And Predict

Run:

```bash
scripts/reset_exercises.sh lesson_2
scripts/run.sh lesson_2 demo
scripts/run.sh lesson_2 exercise
```

Before reading the code, predict:

- Which decorator trims text?
- Which decorator lowercases text?
- Which decorator adds metrics?
- Why does the exercise audit log start empty?

## 15-35 Minutes: Trace The Demo Stack

Open `src/demo/java/tutorial/lesson2/demo/DecoratorDemo.java`.

Draw this stack on paper:

```text
MetricsDecorator
ProfanityMaskDecorator
LowercaseDecorator
TrimDecorator
PlainTextProcessor
```

For the input `"  BUG reports become design signals  "`, write the value after each wrapper. Then open each decorator class and verify your trace.

Now inspect the Java I/O example:

```text
BufferedReader
InputStreamReader
ByteArrayInputStream
```

Identify what behavior each layer adds.

## 35-50 Minutes: Read The Exercise API

Open `src/exercise/java/tutorial/lesson2/exercise/NotificationDecorators.java`.

Group functions by behavior:

- Message before delegate: `withPrefix`, `withSuffix`, `withMessageTransform`, `withTruncation`
- Result after delegate: `withRateLimitNote`
- Side effects: `withAuditTrail`, `withCounting`
- Control flow: `withBlocklist`
- Higher-order composition: `compose`

For each function, answer: does it call `base.send` every time, sometimes, or never?

## 50-95 Minutes: Implement In Rounds

Round 1:

- Implement `withPrefix` and `withSuffix`.
- Run `scripts/run.sh lesson_2 exercise`.

Round 2:

- Implement `withMessageTransform`.
- Use it with `String::trim` or `message -> message.toUpperCase(Locale.ROOT)`.

Round 3:

- Implement `withRateLimitNote`.
- Notice this modifies the returned result, not the original message.

Round 4:

- Implement `withAuditTrail`.
- Decide whether it records the message before or after another decorator transforms it. The answer depends on where it sits in the wrapper stack.

Round 5:

- Implement `withBlocklist`.
- Blocked users should not call the base channel.

Round 6:

- Implement `withTruncation`.
- Test max length `0`, exact length, shorter messages, longer messages, and `-1`.

Round 7:

- Implement `withCounting`.
- Decide whether blocked sends should count by changing where the counter decorator is placed.

Round 8:

- Implement `compose`.
- Use the exercise runner to see how listed decorators become nested wrappers.

## 95-110 Minutes: Verify Answers

Run:

```bash
scripts/apply_answers.sh lesson_2
scripts/run.sh lesson_2 verify
scripts/reset_exercises.sh lesson_2
```

Read any failed assertion as a precise edge-case description. If your code behaves differently, trace wrapper order rather than guessing.

## 110-120 Minutes: Edge-Case Drill

Try these variations:

- Put audit before prefix, then after prefix. Compare the log.
- Put counting outside blocklist, then inside blocklist. Compare the count.
- Put truncation before suffix, then after suffix. Compare output.
- Use `compose` with an empty decorator list.
- Block a user and confirm the base channel is not reached.

Reset when done:

```bash
scripts/reset_exercises.sh lesson_2
```

