# Instructor Notes: Lesson 1 Advanced OOP

## Session Goal

Help experienced developers understand how modern Java models domain behavior with records, classes, interfaces, enums, sealed hierarchies, generics, and collection APIs. Learners should leave able to read a small Java domain model and reason about invariants, polymorphism, and type constraints.

## Learning Outcomes

By the end of 120 minutes, learners should be able to:

- Explain when this repo uses a record, class, enum, interface, sealed interface, or generic class.
- Trace method dispatch from `OopDemo.main` to a concrete `PaymentMethod`.
- Explain why `Money` validates currency and why `Order<T extends LineItem>` uses a bound.
- Implement pricing functions using collections, streams, `Optional`, validation, and simple arithmetic.
- Compare Java's nominal types with object or protocol systems in languages they already know.

## Before Class

Run:

```bash
scripts/reset_exercises.sh lesson_1
scripts/run.sh lesson_1 demo
scripts/run.sh lesson_1 exercise
```

Know the key files:

- `src/demo/java/tutorial/lesson1/demo/OopDemo.java`
- `src/demo/java/tutorial/lesson1/demo/Money.java`
- `src/demo/java/tutorial/lesson1/demo/Order.java`
- `src/demo/java/tutorial/lesson1/demo/PaymentMethod.java`
- `src/exercise/java/tutorial/lesson1/exercise/PriceRules.java`

## Minute-By-Minute Plan

| Time | Segment | Instructor Moves |
| --- | --- | --- |
| 0-10 | Orientation | Ask learners what tools their usual language provides for domain modeling. Map those answers to Java's records, classes, enums, and interfaces. |
| 10-20 | Run the demo | Run `scripts/run.sh lesson_1 demo`. Ask learners to describe the domain before reading source. |
| 20-35 | Entry point reading | Open `OopDemo.java`. Trace object creation, `order.add`, subtotal calculation, discount policy, and payment dispatch. |
| 35-50 | Data and invariants | Open `Money.java`, `LineItem.java`, and `Customer.java`. Discuss compact record constructors and validation. |
| 50-65 | Polymorphism | Open `PaymentMethod.java`, `CreditCard.java`, `BankTransfer.java`, and `Wallet.java`. Explain sealed interfaces and permitted implementations. |
| 65-75 | Generics | Open `Order.java`. Explain `T extends LineItem`, `List.copyOf`, and why `items` is private mutable state. |
| 75-95 | Exercise work | Learners implement the staged `PriceRules` pricing, validation, sorting, and grouping functions from `workbook.md`. |
| 95-108 | Solution compare | Run `scripts/apply_answers.sh lesson_1`, then `scripts/run.sh lesson_1 exercise`. Compare solution choices. |
| 108-118 | Extension | Ask learners to sketch a `GiftCard` payment method or a `VolumeDiscountPolicy`. Discuss what changes are allowed by sealed types. |
| 118-120 | Recap | Summarize: records for values, classes for stateful behavior, interfaces for contracts, sealed interfaces for closed sets, generics for reusable constraints. |

## Teaching Script

Start with the problem, not the syntax:

"This lesson is a miniature order/payment domain. The interesting question is not how to print a string. The question is which states are legal, where validation belongs, and how Java makes illegal states harder to construct."

When opening `Money.java`, point out:

- The record automatically creates accessors named `currency()` and `cents()`.
- The compact constructor validates arguments before instances exist.
- The object is immutable, so methods such as `plus` return new `Money` values.
- `compareTo` is legal only after checking currencies.

Checkpoint question:

"If this were represented as a tuple or plain map in another language, where would the currency check live?"

When opening `Order.java`, emphasize:

- The class owns a mutable `ArrayList` internally.
- `items()` returns `List.copyOf(items)` to protect representation.
- Generic bounds let the class accept `LineItem` subtypes without losing the methods it needs.
- `subtotal()` currently picks the first item's currency, which is enough for a teaching demo but would need stronger rules in production.

When opening `PaymentMethod.java`, use this explanation:

"An interface says what operations exist. A sealed interface says the implementation set is intentionally closed. That gives readers and tools a stronger guarantee than a normal interface."

## Exercise Facilitation

Learners edit `PriceRules.java`.

Recommended order:

1. Implement `subtotal` with a loop first.
2. Implement `itemCount`.
3. Implement `discountedTotal` by calling `subtotal`.
4. Add validation for `discountPercent`.
5. Implement `taxableTotal` and discuss basis points.
6. Implement `shippingCents` and threshold boundaries.
7. Implement `mostExpensiveName` using either a loop or stream.
8. Implement line-total sorting and quantity grouping.

Do not require streams. A loop-based answer is valid and often clearer for learners new to Java. Use streams in the answer discussion to show idiomatic collection processing, not to imply every collection task needs streams.

Hints to give without solving:

- "The item total is unit cents times quantity."
- "Integer division rounds down in Java."
- "`Optional.empty()` is the explicit no-result value."
- "A comparator can compare by `CartItem::unitCents`."

## Expected Answer Behavior

After applying answers:

```bash
scripts/apply_answers.sh lesson_1
scripts/run.sh lesson_1 verify
```

Expected important lines:

```text
lesson_1 answers verified
```

Reset afterward:

```bash
scripts/reset_exercises.sh lesson_1
```

## Common Mistakes

- Returning `null` instead of `Optional.empty()`.
- Modifying input lists unnecessarily.
- Forgetting to multiply by `quantity`.
- Treating `discountPercent` as `0.10` rather than `10`.
- Assuming Java record fields are accessed as `item.unitCents` instead of `item.unitCents()`.

## Discussion Prompts

- When is a record too small for a domain concept?
- Should `Money` allow negative values?
- Should `Order` reject mixed currencies at `add` time or subtotal time?
- Should discounts be methods, objects, lambdas, or enum constants?
- What would change if payment providers performed network I/O?

## Extension Challenge

Ask fast learners to add a new discount policy in `playground/src/java`. They can use the demo package or create a tiny independent class. The goal is to preserve the `DiscountPolicy` signature while changing only the behavior.
