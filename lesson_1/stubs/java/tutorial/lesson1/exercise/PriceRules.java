package tutorial.lesson1.exercise;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public final class PriceRules {
    private PriceRules() {
    }

    public static int subtotal(List<CartItem> items) {
        // TODO: Sum unitCents * quantity for every item.
        // Keep this method side-effect free. The current value is a compilable placeholder.
        return 0;
    }

    public static int itemCount(List<CartItem> items) {
        // TODO: Sum item.quantity() for every item, not just the number of lines.
        return 0;
    }

    public static int discountedTotal(List<CartItem> items, int discountPercent) {
        // TODO: Reuse subtotal, validate discountPercent is between 0 and 100,
        // then return the rounded-down total after discount.
        return subtotal(items);
    }

    public static int taxableTotal(List<CartItem> items, int taxBasisPoints) {
        // TODO: Reuse subtotal, validate taxBasisPoints is between 0 and 10_000,
        // then add tax rounded to the nearest cent. 825 basis points means 8.25%.
        return subtotal(items);
    }

    public static int shippingCents(List<CartItem> items, int freeThresholdCents, int standardShippingCents) {
        // TODO: Validate both money inputs are non-negative. Empty carts ship for 0.
        // Return 0 when subtotal is greater than or equal to freeThresholdCents.
        return 0;
    }

    public static Optional<String> mostExpensiveName(List<CartItem> items) {
        // TODO: Return the name of the item with the largest unitCents value.
        // Return Optional.empty() for an empty list.
        return Optional.empty();
    }

    public static List<String> namesSortedByLineTotalDescending(List<CartItem> items) {
        // TODO: Return item names sorted by line total descending.
        // Break ties alphabetically by name so the result is deterministic.
        return List.of();
    }

    public static Map<String, Integer> quantitiesByName(List<CartItem> items) {
        // TODO: Return a map from item name to total quantity, merging duplicate names.
        return Map.of();
    }
}
