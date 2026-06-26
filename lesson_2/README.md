# Lesson 2: Decorator Usage

This lesson focuses on adding behavior by wrapping objects rather than modifying their concrete classes.

## 120-Minute Plan

| Minutes | Activity |
| --- | --- |
| 0-10 | Compare decorators with middleware, higher-order functions, and mixins from other languages. |
| 10-30 | Run `scripts/run.sh lesson_2 demo` and inspect output order. |
| 30-50 | Trace the custom text decorators and the Java I/O decorator example. |
| 50-70 | Discuss why wrapper order changes behavior. |
| 70-100 | Implement notification decorators in `NotificationDecorators`. |
| 100-115 | Apply answers and compare object decorators with lambda decorators. |
| 115-120 | Identify when a decorator is too implicit and should become an explicit pipeline step. |

## Exercise

Use `workbook.md` for the full two-hour learner path. It includes call-stack tracing, wrapper-order experiments, and side-effect edge cases.

Edit `src/exercise/java/tutorial/lesson2/exercise/NotificationDecorators.java`.

Functions to implement:

- `withPrefix`
- `withSuffix`
- `withMessageTransform`
- `withRateLimitNote`
- `withAuditTrail`
- `withBlocklist`
- `withTruncation`
- `withCounting`
- `compose`

The stubs return a usable channel, so the lesson compiles and runs before completion.

After applying answers, run `scripts/run.sh lesson_2 verify` to check prefix/suffix behavior, audit ordering, blocklist short-circuiting, truncation, counting, and decorator composition.
