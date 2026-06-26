package tutorial.lesson1.demo;

import java.util.ArrayList;
import java.util.List;
import java.util.Objects;

public final class Order<T extends LineItem> {
    private final String id;
    private final Customer customer;
    private final List<T> items = new ArrayList<>();

    public Order(String id, Customer customer) {
        this.id = Objects.requireNonNull(id, "id");
        this.customer = Objects.requireNonNull(customer, "customer");
    }

    public String id() {
        return id;
    }

    public Customer customer() {
        return customer;
    }

    public void add(T item) {
        items.add(Objects.requireNonNull(item, "item"));
    }

    public List<T> items() {
        return List.copyOf(items);
    }

    public Money subtotal() {
        if (items.isEmpty()) {
            return new Money("USD", 0);
        }
        Money total = new Money(items.getFirst().unitPrice().currency(), 0);
        for (T item : items) {
            total = total.plus(item.total());
        }
        return total;
    }

    public Money totalAfter(DiscountPolicy policy) {
        Money subtotal = subtotal();
        return subtotal.minus(policy.discountFor(this, subtotal));
    }
}

