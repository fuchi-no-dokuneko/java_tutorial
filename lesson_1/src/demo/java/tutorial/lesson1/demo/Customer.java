package tutorial.lesson1.demo;

import java.util.Objects;

public record Customer(String id, String displayName, Tier tier) {
    public Customer {
        Objects.requireNonNull(id, "id");
        Objects.requireNonNull(displayName, "displayName");
        Objects.requireNonNull(tier, "tier");
    }

    public enum Tier {
        STANDARD,
        GOLD,
        PLATINUM
    }
}

