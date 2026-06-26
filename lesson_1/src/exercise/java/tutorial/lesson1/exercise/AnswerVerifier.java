package tutorial.lesson1.exercise;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public final class AnswerVerifier {
    private AnswerVerifier() {
    }

    public static void main(String[] args) {
        List<CartItem> items = List.of(
                new CartItem("compiler book", 5000, 1),
                new CartItem("debug notebook", 1200, 3),
                new CartItem("coffee", 450, 2)
        );
        List<CartItem> duplicates = List.of(
                new CartItem("coffee", 450, 1),
                new CartItem("coffee", 450, 2),
                new CartItem("bagel", 300, 3)
        );

        expectEquals(9500, PriceRules.subtotal(items), "subtotal multiplies price by quantity");
        expectEquals(6, PriceRules.itemCount(items), "itemCount sums quantities");
        expectEquals(8550, PriceRules.discountedTotal(items, 10), "discountedTotal applies percent");
        expectEquals(0, PriceRules.discountedTotal(items, 100), "100 percent discount is zero");
        expectEquals(9500, PriceRules.discountedTotal(items, 0), "zero discount preserves subtotal");
        expectEquals(10284, PriceRules.taxableTotal(items, 825), "taxableTotal rounds tax to cents");
        expectEquals(799, PriceRules.shippingCents(items, 10_000, 799), "shipping applies below threshold");
        expectEquals(0, PriceRules.shippingCents(items, 9500, 799), "shipping is free at threshold");
        expectEquals(0, PriceRules.shippingCents(List.of(), 1, 799), "empty cart has no shipping");
        expectEquals(Optional.of("compiler book"), PriceRules.mostExpensiveName(items), "most expensive by unit price");
        expectEquals(Optional.empty(), PriceRules.mostExpensiveName(List.of()), "empty cart has no most expensive item");
        expectEquals(List.of("compiler book", "debug notebook", "coffee"),
                PriceRules.namesSortedByLineTotalDescending(items),
                "names sorted by descending line total");
        expectEquals(Map.of("coffee", 3, "bagel", 3),
                PriceRules.quantitiesByName(duplicates),
                "duplicate names aggregate quantities");

        expectThrows(() -> PriceRules.discountedTotal(items, -1), "negative discount rejected");
        expectThrows(() -> PriceRules.discountedTotal(items, 101), "discount above 100 rejected");
        expectThrows(() -> PriceRules.taxableTotal(items, -1), "negative tax rejected");
        expectThrows(() -> PriceRules.taxableTotal(items, 10_001), "tax above 100 percent rejected");
        expectThrows(() -> PriceRules.shippingCents(items, -1, 799), "negative threshold rejected");
        expectThrows(() -> PriceRules.shippingCents(items, 10_000, -1), "negative shipping rejected");

        System.out.println("lesson_1 answers verified");
    }

    private static void expectEquals(Object expected, Object actual, String label) {
        if (!expected.equals(actual)) {
            throw new AssertionError(label + ": expected " + expected + " but got " + actual);
        }
    }

    private static void expectThrows(Runnable action, String label) {
        try {
            action.run();
        } catch (IllegalArgumentException expected) {
            return;
        }
        throw new AssertionError(label + ": expected IllegalArgumentException");
    }
}
