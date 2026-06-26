package tutorial.lesson1.demo;

import java.time.Instant;

public record CreditCard(String maskedNumber) implements PaymentMethod {
    @Override
    public PaymentReceipt charge(Money amount) {
        return new PaymentReceipt("card " + maskedNumber, amount, "CC-" + Math.abs(maskedNumber.hashCode()), Instant.now());
    }
}

