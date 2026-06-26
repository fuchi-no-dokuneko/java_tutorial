package tutorial.lesson1.demo;

@FunctionalInterface
public interface DiscountPolicy {
    Money discountFor(Order<? extends LineItem> order, Money subtotal);

    static DiscountPolicy none() {
        return (order, subtotal) -> new Money(subtotal.currency(), 0);
    }

    static DiscountPolicy tieredLoyalty() {
        return (order, subtotal) -> switch (order.customer().tier()) {
            case STANDARD -> new Money(subtotal.currency(), 0);
            case GOLD -> subtotal.multiply(0.08);
            case PLATINUM -> subtotal.multiply(0.15);
        };
    }
}

