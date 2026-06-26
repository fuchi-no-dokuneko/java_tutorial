package tutorial.lesson1.demo;

public final class OopDemo {
    private OopDemo() {
    }

    public static void main(String[] args) {
        Customer customer = new Customer("c-100", "Ada", Customer.Tier.PLATINUM);
        Order<LineItem> order = new Order<>("o-900", customer);
        order.add(new LineItem("book-java", "Modern Java", new Money("USD", 4500), 1));
        order.add(new LineItem("lab-time", "Mentored lab hour", new Money("USD", 3000), 2));

        Money subtotal = order.subtotal();
        Money total = order.totalAfter(DiscountPolicy.tieredLoyalty());
        PaymentMethod payment = new CreditCard("**** 4242");
        PaymentReceipt receipt = payment.charge(total);

        System.out.println("Order " + order.id() + " for " + order.customer().displayName());
        System.out.println("Items:");
        for (LineItem item : order.items()) {
            System.out.println("  " + item.quantity() + " x " + item.name() + " = " + item.total().format());
        }
        System.out.println("Subtotal: " + subtotal.format());
        System.out.println("Total after loyalty discount: " + total.format());
        System.out.println("Charged through " + receipt.provider() + " with auth " + receipt.authorizationCode());
    }
}

