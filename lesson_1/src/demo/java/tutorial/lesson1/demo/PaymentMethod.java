package tutorial.lesson1.demo;

public sealed interface PaymentMethod permits CreditCard, BankTransfer, Wallet {
    PaymentReceipt charge(Money amount);
}

