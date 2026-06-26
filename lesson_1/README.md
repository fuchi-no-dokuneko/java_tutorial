# Lesson 1: Advanced OOP In Modern Java

Audience: CS graduates who already know another language and need the Java object model, not introductory programming.

## 120-Minute Plan

| Minutes | Activity |
| --- | --- |
| 0-10 | Compare Java classes, interfaces, records, and sealed types with familiar ADTs or protocol systems. |
| 10-30 | Run `scripts/run.sh lesson_1 demo` and identify each dispatch point. |
| 30-50 | Read the `Money`, `Order`, and `PaymentMethod` types and discuss invariants. |
| 50-75 | Extend the demo in `playground` or add another payment method mentally before checking sealed type restrictions. |
| 75-100 | Implement exercise functions in `PriceRules`. |
| 100-115 | Apply answers and compare implementation choices. |
| 115-120 | Summarize when records, classes, interfaces, and sealed hierarchies are appropriate. |

## Exercise

Use `workbook.md` for the full two-hour learner path. It includes tracing tasks, implementation rounds, and edge-case drills.

Edit `src/exercise/java/tutorial/lesson1/exercise/PriceRules.java`.

Functions to implement:

- `subtotal`
- `itemCount`
- `discountedTotal`
- `taxableTotal`
- `shippingCents`
- `mostExpensiveName`
- `namesSortedByLineTotalDescending`
- `quantitiesByName`

The file compiles before implementation. Use `scripts/apply_answers.sh lesson_1` and `scripts/reset_exercises.sh lesson_1` to switch between completed and stub code.

After applying answers, run `scripts/run.sh lesson_1 verify` to check normal cases, empty input, invalid percentages, shipping thresholds, grouping, sorting, and validation behavior.
