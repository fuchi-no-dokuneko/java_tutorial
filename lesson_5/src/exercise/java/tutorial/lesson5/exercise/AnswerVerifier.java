package tutorial.lesson5.exercise;

import java.util.List;
import java.util.Optional;

public final class AnswerVerifier {
    private AnswerVerifier() {
    }

    public static void main(String[] args) throws NoSuchMethodException {
        expectEquals(List.of("Permissions", "RuntimeCheck"),
                AnnotationExplorer.annotationSimpleNames(UserService.class),
                "annotationSimpleNames sees repeatable container and inherited runtime annotation");
        expectEquals("GET /users/{id}",
                AnnotationExplorer.endpointSummary(UserService.class, "findUser"),
                "endpointSummary reads annotation attributes");
        expectEquals("<missing>",
                AnnotationExplorer.endpointSummary(UserService.class, "missing"),
                "endpointSummary handles missing method");
        expectEquals(List.of("user:read", "user:write"),
                AnnotationExplorer.permissionValues(UserService.class),
                "permissionValues expands repeatable annotations");
        expectEquals(Optional.of("base-service-policy"),
                AnnotationExplorer.inheritedRuntimeCheck(UserService.class),
                "inheritedRuntimeCheck sees @Inherited annotation");
        expectEquals(List.of("external-id"),
                AnnotationExplorer.typeUseHintsOnFirstParameter(UserService.class, "findUser"),
                "type-use hint is visible on annotated parameter type");
        expectEquals(List.of(),
                AnnotationExplorer.typeUseHintsOnFirstParameter(UserService.class, "missing"),
                "type-use hint handles missing method");
        expectEquals("since=2.0, forRemoval=true",
                AnnotationExplorer.deprecatedSummary(LegacyApi.class.getDeclaredMethod("oldName")),
                "deprecatedSummary reads built-in annotation attributes");
        expectEquals("<not deprecated>",
                AnnotationExplorer.deprecatedSummary(UserService.class.getDeclaredMethod("findUser", String.class)),
                "deprecatedSummary handles non-deprecated method");
        expectEquals(Optional.of("timing"),
                AnnotationExplorer.decoratorName(AuditService.class, "save"),
                "decoratorName reads framework-style decorator annotation");
        expectEquals(Optional.empty(),
                AnnotationExplorer.decoratorName(AuditService.class, "missing"),
                "decoratorName handles missing method");
        expectEquals(true,
                AnnotationExplorer.hasGetterSetterMetadata(Profile.class, "nickname"),
                "hasGetterSetterMetadata sees class getter and field setter annotations");
        expectEquals(false,
                AnnotationExplorer.hasGetterSetterMetadata(Profile.class, "missing"),
                "hasGetterSetterMetadata handles missing field");
        expectEquals(Optional.of("annotation-exercise-package"),
                AnnotationExplorer.packageMarkerValue(UserService.class.getPackage()),
                "packageMarkerValue reads package-info annotation");
        expectEquals(Optional.of("user_id"),
                AnnotationExplorer.recordComponentColumn(UserRow.class, "id"),
                "recordComponentColumn reads record component annotation");
        expectEquals(Optional.empty(),
                AnnotationExplorer.recordComponentColumn(UserRow.class, "missing"),
                "recordComponentColumn handles missing component");
        expectEquals(List.of("entity"),
                AnnotationExplorer.typeParameterTags(Repository.class),
                "typeParameterTags reads type parameter annotation");

        System.out.println("lesson_5 answers verified");
    }

    private static void expectEquals(Object expected, Object actual, String label) {
        if (!expected.equals(actual)) {
            throw new AssertionError(label + ": expected " + expected + " but got " + actual);
        }
    }
}
