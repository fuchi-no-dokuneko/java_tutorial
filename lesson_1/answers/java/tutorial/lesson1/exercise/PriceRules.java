package tutorial.lesson1.exercise;

import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

public final class PriceRules {
    private PriceRules() {
    }

    public static int subtotal(List<CartItem> items) {
        return items.stream()
                .mapToInt(item -> item.unitCents() * item.quantity())
                .sum();
    }

    public static int itemCount(List<CartItem> items) {
        return items.stream()
                .mapToInt(CartItem::quantity)
                .sum();
    }

    public static int discountedTotal(List<CartItem> items, int discountPercent) {
        if (discountPercent < 0 || discountPercent > 100) {
            throw new IllegalArgumentException("discountPercent must be between 0 and 100");
        }
        int subtotal = subtotal(items);
        return subtotal * (100 - discountPercent) / 100;
    }

    public static int taxableTotal(List<CartItem> items, int taxBasisPoints) {
        if (taxBasisPoints < 0 || taxBasisPoints > 10_000) {
            throw new IllegalArgumentException("taxBasisPoints must be between 0 and 10_000");
        }
        int subtotal = subtotal(items);
        return subtotal + (int) Math.round(subtotal * taxBasisPoints / 10_000.0);
    }

    public static int shippingCents(List<CartItem> items, int freeThresholdCents, int standardShippingCents) {
        if (freeThresholdCents < 0) {
            throw new IllegalArgumentException("freeThresholdCents must be non-negative");
        }
        if (standardShippingCents < 0) {
            throw new IllegalArgumentException("standardShippingCents must be non-negative");
        }
        int subtotal = subtotal(items);
        if (items.isEmpty() || subtotal >= freeThresholdCents) {
            return 0;
        }
        return standardShippingCents;
    }

    public static Optional<String> mostExpensiveName(List<CartItem> items) {
        return items.stream()
                .max(Comparator.comparingInt(CartItem::unitCents))
                .map(CartItem::name);
    }

    public static List<String> namesSortedByLineTotalDescending(List<CartItem> items) {
        return items.stream()
                .sorted(Comparator.<CartItem>comparingInt(item -> item.unitCents() * item.quantity())
                        .reversed()
                        .thenComparing(CartItem::name))
                .map(CartItem::name)
                .toList();
    }

    public static Map<String, Integer> quantitiesByName(List<CartItem> items) {
        return items.stream()
                .collect(Collectors.toMap(
                        CartItem::name,
                        CartItem::quantity,
                        Integer::sum,
                        LinkedHashMap::new));
    }
}
