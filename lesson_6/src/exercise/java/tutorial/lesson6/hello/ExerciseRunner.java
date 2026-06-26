package tutorial.lesson6.hello;

public final class ExerciseRunner {
    private ExerciseRunner() {
    }

    public static void main(String[] args) {
        GreetingService service = new GreetingService(new GreetingProperties("Hello", "World", 40));

        // This runner is safe before answers are applied; it prints behavior without asserting it.
        System.out.println(service.hello("", "").message());
        System.out.println(service.hello("Ada", "?").message());
        System.out.println("normalized name: " + service.normalizeName("  Grace   Hopper  "));
        System.out.println("normalized punctuation: " + service.normalizePunctuation("."));
    }
}
