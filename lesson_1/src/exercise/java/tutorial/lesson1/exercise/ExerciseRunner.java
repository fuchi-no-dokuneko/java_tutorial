package tutorial.lesson1.exercise;

import java.util.List;

public final class ExerciseRunner {
    private ExerciseRunner() {
    }

    public static void main(String[] args) {
        List<CartItem> items = List.of(
                new CartItem("compiler book", 5000, 1),
                new CartItem("debug notebook", 1200, 3),
                new CartItem("coffee", 450, 2)
        );

        System.out.println("subtotal cents: " + PriceRules.subtotal(items));
        System.out.println("item count: " + PriceRules.itemCount(items));
        System.out.println("discounted cents: " + PriceRules.discountedTotal(items, 10));
        System.out.println("taxed cents: " + PriceRules.taxableTotal(items, 825));
        System.out.println("shipping cents: " + PriceRules.shippingCents(items, 10_000, 799));
        System.out.println("most expensive: " + PriceRules.mostExpensiveName(items).orElse("<none>"));
        System.out.println("by line total: " + PriceRules.namesSortedByLineTotalDescending(items));
        System.out.println("quantities: " + PriceRules.quantitiesByName(items));
    }
}
