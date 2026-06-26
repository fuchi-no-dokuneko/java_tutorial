package tutorial.lesson1.demo;

import java.util.Objects;

public record Money(String currency, long cents) implements Comparable<Money> {
    public Money {
        Objects.requireNonNull(currency, "currency");
        if (currency.isBlank()) {
            throw new IllegalArgumentException("currency must not be blank");
        }
    }

    public Money plus(Money other) {
        requireSameCurrency(other);
        return new Money(currency, cents + other.cents);
    }

    public Money minus(Money other) {
        requireSameCurrency(other);
        return new Money(currency, cents - other.cents);
    }

    public Money times(int quantity) {
        if (quantity < 0) {
            throw new IllegalArgumentException("quantity must be non-negative");
        }
        return new Money(currency, cents * quantity);
    }

    public Money multiply(double factor) {
        if (factor < 0.0) {
            throw new IllegalArgumentException("factor must be non-negative");
        }
        return new Money(currency, Math.round(cents * factor));
    }

    public String format() {
        return "%s %.2f".formatted(currency, cents / 100.0);
    }

    @Override
    public int compareTo(Money other) {
        requireSameCurrency(other);
        return Long.compare(cents, other.cents);
    }

    private void requireSameCurrency(Money other) {
        Objects.requireNonNull(other, "other");
        if (!currency.equals(other.currency)) {
            throw new IllegalArgumentException("currency mismatch: " + currency + " vs " + other.currency);
        }
    }
}

