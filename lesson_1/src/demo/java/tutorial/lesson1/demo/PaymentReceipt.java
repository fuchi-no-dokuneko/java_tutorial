package tutorial.lesson1.demo;

import java.time.Instant;

public record PaymentReceipt(String provider, Money amount, String authorizationCode, Instant capturedAt) {
}

