# Instructor Notes: Lesson 3 Multi-Threading

## Session Goal

Teach Java concurrency as task coordination plus state discipline. Learners should understand how to run independent work concurrently, collect results, and avoid shared mutable state when aggregation is simpler.

## Learning Outcomes

By the end of 120 minutes, learners should be able to:

- Explain the difference between a thread, task, executor, future, and atomic value.
- Use an `ExecutorService` with try-with-resources.
- Collect `Future` results and handle interruption correctly.
- Explain virtual threads at a practical level.
- Implement a parallel word-count exercise by producing independent maps and merging them.

## Before Class

Run:

```bash
scripts/reset_exercises.sh lesson_3
scripts/run.sh lesson_3 demo
scripts/run.sh lesson_3 exercise
```

Confirm `javac -version` is 21 or newer. Lesson 3 uses `Executors.newVirtualThreadPerTaskExecutor()`.

Know the key files:

- `src/demo/java/tutorial/lesson3/demo/ThreadingDemo.java`
- `src/exercise/java/tutorial/lesson3/exercise/ConcurrentStats.java`

## Minute-By-Minute Plan

| Time | Segment | Instructor Moves |
| --- | --- | --- |
| 0-10 | Orientation | Ask learners what concurrency tools they know: async/await, goroutines, channels, promises, worker pools, processes. |
| 10-25 | Run the demo | Run `scripts/run.sh lesson_3 demo`. Identify sequential, fixed-pool, `CompletableFuture`, virtual-thread, and atomic-counter output. |
| 25-42 | Fixed thread pool | Open `ThreadingDemo.java`. Explain `submit`, `Future`, `get`, and executor closure. |
| 42-55 | CompletableFuture | Explain a simple async pipeline and where production code needs error handling. |
| 55-68 | Virtual threads | Explain that virtual threads make blocking task-per-request style cheaper, but do not remove the need for state safety. |
| 68-78 | Shared state | Discuss `AtomicInteger` and why result aggregation is often clearer than shared mutation. |
| 78-100 | Exercise work | Learners implement the staged concurrency and aggregation lab from `workbook.md`. |
| 100-112 | Solution compare | Apply answers, run the exercise, and compare error handling choices. |
| 112-118 | Performance discussion | Ask when the parallel solution is slower than sequential. Discuss task overhead and input size. |
| 118-120 | Recap | Summarize: isolate work, return values, merge results, close executors, respect interruption. |

## Teaching Script

Open with:

"Concurrency is not just making code faster. It is deciding what can happen independently and what data must be coordinated."

For the fixed-pool section, trace this sequence:

1. Create a bounded executor.
2. Submit independent prime-count tasks.
3. Store futures.
4. Read each result with `get`.
5. Let try-with-resources close the executor.

Key explanation:

"The task is concurrent, but result collection here is deliberately boring. Boring result collection is a feature."

For virtual threads:

"A virtual thread is still a Java thread from the programmer's perspective. The runtime can schedule many of them efficiently, especially when they block. They are not a substitute for thinking about shared state."

## Exercise Facilitation

Learners edit `ConcurrentStats.java`.

Recommended implementation path:

1. Leave `countWordsSequential` unchanged.
2. Implement `mergeCounts` and `mergeAll` first because the parallel solution depends on them.
3. Implement `totalWordCount`, `topWords`, and `topWord`.
4. Implement exact document matching and stop-word filtering.
5. Implement `countWordsParallel` by submitting one task per document.
6. Implement ordered parallel document lengths.
7. Catch `InterruptedException`, restore the interrupt flag, and throw an unchecked exception.
8. Catch `ExecutionException` and wrap it.

Hints:

- "Do not have every task mutate one shared map."
- "Return one map per document, then merge."
- "Use at most `documents.size()` workers."
- "An empty document list should not create a zero-sized pool."

## Expected Answer Behavior

After applying answers:

```bash
scripts/apply_answers.sh lesson_3
scripts/run.sh lesson_3 verify
```

Expected important lines:

```text
lesson_3 answers verified
```

## Common Mistakes

- Creating a fixed pool with size zero for an empty input.
- Updating a shared `HashMap` from multiple tasks.
- Swallowing `InterruptedException`.
- Forgetting `future.get()` can throw `ExecutionException`.
- Measuring tiny inputs and concluding concurrency is always faster.

## Discussion Prompts

- What would change if documents were read from disk or network?
- Should this use virtual threads instead of a fixed pool?
- How would you preserve input order in the output?
- Where should cancellation be handled?
- What is the smallest input where parallelism might pay off?

## Extension Challenge

Ask learners to add a stop-word filter for words such as `the`, `and`, and `are`. Then ask whether the filter belongs inside `wordsIn`, inside each task, or as a separate preprocessing step.
