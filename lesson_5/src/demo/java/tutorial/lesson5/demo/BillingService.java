package tutorial.lesson5.demo;

public final class BillingService {
    @Logged("billing")
    public String charge(String accountId, int cents) {
        return "charged " + accountId + " " + cents + " cents";
    }
}

