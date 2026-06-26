# Learner Workbook: Lesson 3 Multi-Threading

This workbook is designed to take about two hours. The goal is not to make every line concurrent. The goal is to know where concurrency helps, how Java represents tasks, and how to avoid unsafe shared state.

## What You Should Understand By The End

- The difference between a task, thread, executor, future, and atomic value.
- Why result aggregation is often safer than mutating shared state.
- How to preserve deterministic output while running work concurrently.
- How interruption and task failure should be handled.
- Why parallelism has overhead and is not always faster.

## 0-15 Minutes: Run And Label Output

Run:

```bash
scripts/reset_exercises.sh lesson_3
scripts/run.sh lesson_3 demo
scripts/run.sh lesson_3 exercise
```

Label each demo output line as one of:

- sequential
- fixed thread pool
- `CompletableFuture`
- virtual thread
- atomic counter

## 15-35 Minutes: Trace The Demo

Open `src/demo/java/tutorial/lesson3/demo/ThreadingDemo.java`.

Trace the fixed-pool section:

1. Executor is created.
2. Tasks are submitted.
3. Futures are stored.
4. Results are collected.
5. Executor is closed.

Then inspect the virtual-thread section. Write one sentence explaining what virtual threads make cheaper, and one sentence explaining what they do not solve.

## 35-50 Minutes: Read The Exercise API

Open `src/exercise/java/tutorial/lesson3/exercise/ConcurrentStats.java`.

Group functions by skill:

- Counting: `countWordsSequential`, `countWordsParallel`, `countWordsExcludingStopWords`
- Merging: `mergeCounts`, `mergeAll`
- Ranking: `topWord`, `topWords`
- Querying: `countDocumentsContaining`
- Ordered parallel results: `documentLengthsParallel`

Before editing, identify which functions can be implemented without concurrency. Those are good warmups.

## 50-95 Minutes: Implement In Rounds

Round 1:

- Implement `mergeCounts`.
- Verify it returns a new map and does not mutate inputs.

Round 2:

- Implement `mergeAll`.
- Test an empty list and overlapping keys.

Round 3:

- Implement `totalWordCount`, `topWords`, and `topWord`.
- Tie-break alphabetically so output is deterministic.

Round 4:

- Implement `countDocumentsContaining`.
- It must match exact tokens, not substrings.
- Blank search words return `0`.

Round 5:

- Implement `countWordsExcludingStopWords`.
- Normalize stop words to lowercase.

Round 6:

- Implement `countWordsParallel`.
- Do not let worker tasks mutate one shared `HashMap`.
- Each task should produce a map; the caller merges maps.

Round 7:

- Implement `documentLengthsParallel`.
- Preserve input order even though work runs concurrently.

## 95-110 Minutes: Verify Answers

Run:

```bash
scripts/apply_answers.sh lesson_3
scripts/run.sh lesson_3 verify
scripts/reset_exercises.sh lesson_3
```

Read failures carefully. Concurrency bugs often show up as nondeterministic output, mutation of input maps, or wrong ordering.

## 110-120 Minutes: Edge-Case Drill

Try these cases:

- Empty document list
- Blank document
- Repeated punctuation
- Uppercase and lowercase copies of the same word
- Search for `thread` when documents contain `threads`
- `topWords` with limit `0`, `1`, larger than map size, and `-1`
- Stop words with different casing

Reset when done:

```bash
scripts/reset_exercises.sh lesson_3
```

