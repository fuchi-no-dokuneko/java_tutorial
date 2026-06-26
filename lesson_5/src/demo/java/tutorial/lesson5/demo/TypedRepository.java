package tutorial.lesson5.demo;

public final class TypedRepository<@TypeParameterRole("entity") T> {
    private final Class<T> entityType;

    public TypedRepository(Class<T> entityType) {
        this.entityType = entityType;
    }

    public Class<T> entityType() {
        return entityType;
    }
}

