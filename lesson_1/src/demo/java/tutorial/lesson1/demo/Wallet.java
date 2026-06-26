package tutorial.lesson1.demo;

import java.time.Instant;
import java.util.Objects;

public final class Wallet implements PaymentMethod {
    private final String accountId;

    public Wallet(String accountId) {
        this.accountId = Objects.requireNonNull(accountId, "accountId");
    }

    @Override
    public PaymentReceipt charge(Money amount) {
        return new PaymentReceipt("wallet " + accountId, amount, "WALLET-" + accountId.length(), Instant.now());
    }
}

