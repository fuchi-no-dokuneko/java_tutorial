# Lesson 3: Multi-Threading

This lesson presents Java concurrency as task orchestration plus shared-state discipline.

## 120-Minute Plan

| Minutes | Activity |
| --- | --- |
| 0-10 | Compare Java threads, executors, futures, and async pipelines with concurrency tools in other languages. |
| 10-30 | Run `scripts/run.sh lesson_3 demo` and identify which code is concurrent. |
| 30-50 | Read the executor and virtual-thread sections. |
| 50-70 | Discuss shared mutable state, atomics, and when immutable results are simpler. |
| 70-100 | Implement the word-statistics exercise functions. |
| 100-115 | Apply answers and compare sequential and parallel result construction. |
| 115-120 | Summarize when not to add concurrency. |

## Exercise

Use `workbook.md` for the full two-hour learner path. It includes concurrency tracing, staged implementation rounds, and edge-case drills.

Edit `src/exercise/java/tutorial/lesson3/exercise/ConcurrentStats.java`.

Functions to implement:

- `countWordsParallel`
- `mergeCounts`
- `mergeAll`
- `totalWordCount`
- `topWord`
- `topWords`
- `countDocumentsContaining`
- `countWordsExcludingStopWords`
- `documentLengthsParallel`

The stubs use simple behavior so learners can run the file before implementing the concurrent solution.

After applying answers, run `scripts/run.sh lesson_3 verify` to check parallel/sequential consistency, deterministic top-N ordering, exact token matching, stop-word filtering, empty input, and ordered parallel results.
