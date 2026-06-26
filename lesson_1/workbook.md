# Learner Workbook: Lesson 1 Advanced OOP

This workbook is designed to take about two hours. Do not try to finish by reading quickly. The point is to use the code as a Java lab: run it, trace it, predict behavior, edit small functions, and test edge cases.

## What You Should Understand By The End

- Why Java uses records, classes, enums, interfaces, sealed interfaces, and generics in different places.
- How constructor validation protects object invariants.
- How to read Java method signatures and collection types.
- How `Optional` represents "no result" without returning `null`.
- How small pricing rules expose edge cases such as empty carts, duplicate names, percentage boundaries, and deterministic sorting.

## 0-15 Minutes: Run Before Reading

Run:

```bash
scripts/reset_exercises.sh lesson_1
scripts/run.sh lesson_1 demo
scripts/run.sh lesson_1 exercise
```

Write down answers to these questions before opening the files:

- What objects seem to exist in the order domain?
- Which output lines look like calculated values?
- Which exercise outputs are obviously placeholders?
- What values should the placeholders eventually return?

## 15-35 Minutes: Trace The Demo

Open `src/demo/java/tutorial/lesson1/demo/OopDemo.java`.

Trace the code in this order:

1. `Customer`
2. `Order<LineItem>`
3. `LineItem`
4. `DiscountPolicy.tieredLoyalty()`
5. `PaymentMethod`
6. `CreditCard.charge`

Pause on each type and decide whether it is data, behavior, or both. Then inspect `Money.java` and answer:

- Why does `Money.plus` reject different currencies?
- Why does `Money.times` return a new object instead of changing the old one?
- Why is `Money` a record but `Order` is a class?

## 35-55 Minutes: Read The Exercise API

Open `src/exercise/java/tutorial/lesson1/exercise/PriceRules.java`.

Read every TODO before editing. Group the functions by skill:

- Arithmetic: `subtotal`, `itemCount`, `discountedTotal`, `taxableTotal`
- Business rules: `shippingCents`
- Optional result: `mostExpensiveName`
- Collection ordering: `namesSortedByLineTotalDescending`
- Grouping: `quantitiesByName`

For each function, write one normal case and one edge case in a comment or notebook.

## 55-95 Minutes: Implement In Rounds

Round 1:

- Implement `subtotal`.
- Implement `itemCount`.
- Run `scripts/run.sh lesson_1 exercise`.

Round 2:

- Implement `discountedTotal`.
- Test `0`, `10`, and `100` percent discounts.
- Decide what should happen for `-1` and `101`.

Round 3:

- Implement `taxableTotal`.
- Use basis points: `825` means `8.25%`.
- Tax should round to the nearest cent.

Round 4:

- Implement `shippingCents`.
- Empty carts should ship for `0`.
- A cart exactly at the free threshold should ship for `0`.

Round 5:

- Implement `mostExpensiveName`.
- Use `Optional.empty()` for empty input.

Round 6:

- Implement sorted names by line total.
- Line total means `unitCents * quantity`.
- If two lines tie, sort alphabetically by name.

Round 7:

- Implement quantity grouping by name.
- Duplicate item names should merge quantities.

## 95-110 Minutes: Verify Answers

Run:

```bash
scripts/apply_answers.sh lesson_1
scripts/run.sh lesson_1 verify
scripts/reset_exercises.sh lesson_1
```

If your solution differs from the answers but passes the same behavior, that is fine. Compare the tradeoffs:

- Loop versus stream
- Early validation versus late validation
- Returning mutable versus immutable collections
- Tie-breaking rules for deterministic output

## 110-120 Minutes: Edge-Case Drill

Create your own cart examples in `ExerciseRunner.java` or a scratch file in `playground`.

Test at least five cases:

- Empty cart
- One item with quantity greater than one
- Two items with the same name
- Free-shipping threshold exactly equal to subtotal
- Discount percent at `0`, `100`, and invalid boundaries
- Tax that rounds up and tax that rounds down

Finish by resetting:

```bash
scripts/reset_exercises.sh lesson_1
```

