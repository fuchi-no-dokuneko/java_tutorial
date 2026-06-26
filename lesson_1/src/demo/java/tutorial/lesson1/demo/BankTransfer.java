package tutorial.lesson1.demo;

import java.time.Instant;
import java.util.Objects;

public final class BankTransfer implements PaymentMethod {
    private final String routingAlias;

    public BankTransfer(String routingAlias) {
        this.routingAlias = Objects.requireNonNull(routingAlias, "routingAlias");
    }

    @Override
    public PaymentReceipt charge(Money amount) {
        return new PaymentReceipt("bank " + routingAlias, amount, "ACH-" + amount.cents(), Instant.now());
    }
}

