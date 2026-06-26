package tutorial.lesson5.exercise;

public final class AuditService {
    @Decorates("timing")
    public String save(String value) {
        return "saved " + value;
    }
}

