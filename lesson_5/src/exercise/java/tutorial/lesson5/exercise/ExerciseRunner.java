package tutorial.lesson5.exercise;

public final class ExerciseRunner {
    private ExerciseRunner() {
    }

    public static void main(String[] args) throws NoSuchMethodException {
        System.out.println("class annotations: " + AnnotationExplorer.annotationSimpleNames(UserService.class));
        System.out.println("endpoint: " + AnnotationExplorer.endpointSummary(UserService.class, "findUser"));
        System.out.println("permissions: " + AnnotationExplorer.permissionValues(UserService.class));
        System.out.println("inherited runtime check: " + AnnotationExplorer.inheritedRuntimeCheck(UserService.class).orElse("<none>"));
        System.out.println("type-use hints: " + AnnotationExplorer.typeUseHintsOnFirstParameter(UserService.class, "findUser"));
        System.out.println("deprecated: " + AnnotationExplorer.deprecatedSummary(LegacyApi.class.getDeclaredMethod("oldName")));
        System.out.println("decorator name: " + AnnotationExplorer.decoratorName(AuditService.class, "save").orElse("<none>"));
        System.out.println("getter/setter metadata: " + AnnotationExplorer.hasGetterSetterMetadata(Profile.class, "nickname"));
        System.out.println("package marker: " + AnnotationExplorer.packageMarkerValue(UserService.class.getPackage()).orElse("<none>"));
        System.out.println("record component column: " + AnnotationExplorer.recordComponentColumn(UserRow.class, "id").orElse("<none>"));
        System.out.println("type parameter tags: " + AnnotationExplorer.typeParameterTags(Repository.class));
    }
}
