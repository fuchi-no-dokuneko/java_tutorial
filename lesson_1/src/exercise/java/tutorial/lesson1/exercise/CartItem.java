package tutorial.lesson1.exercise;

public record CartItem(String name, int unitCents, int quantity) {
    public CartItem {
        if (name == null || name.isBlank()) {
            throw new IllegalArgumentException("name must not be blank");
        }
        if (unitCents < 0) {
            throw new IllegalArgumentException("unitCents must be non-negative");
        }
        if (quantity <= 0) {
            throw new IllegalArgumentException("quantity must be positive");
        }
    }
}

