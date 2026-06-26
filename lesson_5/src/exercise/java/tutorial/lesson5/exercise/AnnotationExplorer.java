package tutorial.lesson5.exercise;

import java.lang.reflect.Method;
import java.util.List;
import java.util.Optional;

public final class AnnotationExplorer {
    private AnnotationExplorer() {
    }

    public static List<String> annotationSimpleNames(Class<?> type) {
        // TODO: Return simple names for annotations visible from type.getAnnotations().
        // This should include inherited runtime annotations.
        return List.of();
    }

    public static String endpointSummary(Class<?> type, String methodName) {
        // TODO: Find the method by name, read @Endpoint, and return "METHOD path".
        // Return "<missing>" if the method or annotation is absent.
        return "<missing>";
    }

    public static List<String> permissionValues(Class<?> type) {
        // TODO: Read repeatable @Permission annotations from a class with getAnnotationsByType.
        return List.of();
    }

    public static Optional<String> inheritedRuntimeCheck(Class<?> type) {
        // TODO: Read @RuntimeCheck from the class. Because it is @Inherited, subclasses can see it.
        return Optional.empty();
    }

    public static List<String> typeUseHintsOnFirstParameter(Class<?> type, String methodName) {
        // TODO: Find the method, inspect the first parameter's annotated type,
        // and return TypeHint values found there.
        return List.of();
    }

    public static String deprecatedSummary(Method method) {
        // TODO: Read @Deprecated and return "since=<value>, forRemoval=<value>".
        // Return "<not deprecated>" when the annotation is absent.
        return "<not deprecated>";
    }

    public static Optional<String> decoratorName(Class<?> type, String methodName) {
        // TODO: Find a method and read its @Decorates value.
        // Return Optional.empty() when the method or annotation is absent.
        return Optional.empty();
    }

    public static boolean hasGetterSetterMetadata(Class<?> type, String fieldName) {
        // TODO: Return true when @AutoGetter is present on the class and @AutoSetter
        // is present on the named field. These annotations are metadata only here.
        return false;
    }

    public static Optional<String> packageMarkerValue(Package targetPackage) {
        // TODO: Read @PackageMarker from package-info.java metadata.
        return Optional.empty();
    }

    public static Optional<String> recordComponentColumn(Class<?> recordType, String componentName) {
        // TODO: Find a record component by name and read @RecordColumn.
        return Optional.empty();
    }

    public static List<String> typeParameterTags(Class<?> type) {
        // TODO: Read @TypeParameterTag values from type parameter declarations.
        return List.of();
    }
}
