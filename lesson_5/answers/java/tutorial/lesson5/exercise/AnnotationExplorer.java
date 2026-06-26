package tutorial.lesson5.exercise;

import java.lang.annotation.Annotation;
import java.lang.reflect.Method;
import java.lang.reflect.Parameter;
import java.lang.reflect.RecordComponent;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;

public final class AnnotationExplorer {
    private AnnotationExplorer() {
    }

    public static List<String> annotationSimpleNames(Class<?> type) {
        return Arrays.stream(type.getAnnotations())
                .map(annotation -> annotation.annotationType().getSimpleName())
                .sorted()
                .toList();
    }

    public static String endpointSummary(Class<?> type, String methodName) {
        return findMethod(type, methodName)
                .map(method -> method.getAnnotation(Endpoint.class))
                .map(endpoint -> endpoint.method() + " " + endpoint.path())
                .orElse("<missing>");
    }

    public static List<String> permissionValues(Class<?> type) {
        return Arrays.stream(type.getAnnotationsByType(Permission.class))
                .map(Permission::value)
                .sorted()
                .toList();
    }

    public static Optional<String> inheritedRuntimeCheck(Class<?> type) {
        return Optional.ofNullable(type.getAnnotation(RuntimeCheck.class))
                .map(RuntimeCheck::value);
    }

    public static List<String> typeUseHintsOnFirstParameter(Class<?> type, String methodName) {
        return findMethod(type, methodName)
                .filter(method -> method.getParameterCount() > 0)
                .map(method -> method.getParameters()[0])
                .map(AnnotationExplorer::typeHintValues)
                .orElse(List.of());
    }

    public static String deprecatedSummary(Method method) {
        Deprecated deprecated = method.getAnnotation(Deprecated.class);
        if (deprecated == null) {
            return "<not deprecated>";
        }
        return "since=" + deprecated.since() + ", forRemoval=" + deprecated.forRemoval();
    }

    public static Optional<String> decoratorName(Class<?> type, String methodName) {
        return findMethod(type, methodName)
                .map(method -> method.getAnnotation(Decorates.class))
                .map(Decorates::value);
    }

    public static boolean hasGetterSetterMetadata(Class<?> type, String fieldName) {
        if (!type.isAnnotationPresent(AutoGetter.class)) {
            return false;
        }
        try {
            return type.getDeclaredField(fieldName).isAnnotationPresent(AutoSetter.class);
        } catch (NoSuchFieldException exception) {
            return false;
        }
    }

    public static Optional<String> packageMarkerValue(Package targetPackage) {
        return Optional.ofNullable(targetPackage.getAnnotation(PackageMarker.class))
                .map(PackageMarker::value);
    }

    public static Optional<String> recordComponentColumn(Class<?> recordType, String componentName) {
        if (!recordType.isRecord()) {
            return Optional.empty();
        }
        return Arrays.stream(recordType.getRecordComponents())
                .filter(component -> component.getName().equals(componentName))
                .map(component -> component.getAnnotation(RecordColumn.class))
                .filter(annotation -> annotation != null)
                .map(RecordColumn::value)
                .findFirst();
    }

    public static List<String> typeParameterTags(Class<?> type) {
        return Arrays.stream(type.getTypeParameters())
                .map(parameter -> parameter.getAnnotation(TypeParameterTag.class))
                .filter(annotation -> annotation != null)
                .map(TypeParameterTag::value)
                .toList();
    }

    private static Optional<Method> findMethod(Class<?> type, String methodName) {
        return Arrays.stream(type.getDeclaredMethods())
                .filter(method -> method.getName().equals(methodName))
                .findFirst();
    }

    private static List<String> typeHintValues(Parameter parameter) {
        return Arrays.stream(parameter.getAnnotatedType().getAnnotations())
                .filter(annotation -> annotation.annotationType().equals(TypeHint.class))
                .map(annotation -> ((TypeHint) annotation).value())
                .toList();
    }
}
