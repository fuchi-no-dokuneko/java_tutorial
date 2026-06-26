package tutorial.lesson5.exercise;

public final class LegacyApi {
    private LegacyApi() {
    }

    @Deprecated(since = "2.0", forRemoval = true)
    public static String oldName() {
        return "legacy";
    }
}

