package tutorial.lesson5.demo;

import java.lang.annotation.Annotation;
import java.beans.ConstructorProperties;
import java.lang.reflect.Constructor;
import java.lang.reflect.Method;
import java.lang.reflect.Parameter;
import java.lang.reflect.RecordComponent;
import java.lang.reflect.TypeVariable;
import java.util.Arrays;
import java.util.List;

public final class AnnotationUseDemo {
    private AnnotationUseDemo() {
    }

    @SuppressWarnings("deprecation")
    public static void main(String[] args) throws ReflectiveOperationException {
        System.out.println("@Override output: " + new JsonHandler().handle("Ada"));
        System.out.println("@FunctionalInterface output: " + runHandler(name -> "hello " + name, "Grace"));
        System.out.println("@SafeVarargs output: " + AnnotationUtilities.flatten(List.of("a"), List.of("b", "c")));
        System.out.println("@SuppressWarnings output: " + AnnotationUtilities.rawListDemo());
        System.out.println("@Deprecated output: " + AnnotationUtilities.oldEndpoint());

        printClassAnnotations(ApiController.class);
        printClassAnnotations(AdminController.class);
        printInheritedAnnotation();
        printMethodAnnotations(ApiController.class.getDeclaredMethod("createUser", String.class));
        printRepeatableAnnotations(ApiController.class);
        printRetentionVisibility();
        printTypeUseAnnotation();
        printDecoratorStyleAnnotation();
        printGetterSetterStyleAnnotations();
        printPackageAnnotation();
        printRecordComponentAnnotation();
        printTypeParameterAnnotation();
        printConstructorProperties();
        printSourceOnlyMarkers();
    }

    private static String runHandler(RequestHandler handler, String name) {
        return handler.handle(name);
    }

    private static void printClassAnnotations(Class<?> type) {
        System.out.println("class annotations on " + type.getSimpleName() + ":");
        for (Annotation annotation : type.getAnnotations()) {
            System.out.println("  " + annotation);
        }
    }

    private static void printInheritedAnnotation() {
        Audited audited = AdminController.class.getAnnotation(Audited.class);
        System.out.println("@Inherited annotation visible on subclass: " + audited.value());
    }

    private static void printMethodAnnotations(Method method) {
        Route route = method.getAnnotation(Route.class);
        Trace trace = method.getAnnotation(Trace.class);
        System.out.println("method route: " + route.method() + " " + route.path());
        System.out.println("method trace: " + trace.value());
    }

    private static void printRepeatableAnnotations(Class<?> type) {
        List<String> roles = Arrays.stream(type.getAnnotationsByType(Role.class))
                .map(Role::value)
                .toList();
        System.out.println("@Repeatable roles: " + roles);
    }

    private static void printRetentionVisibility() {
        boolean runtimeVisible = RetentionExamples.class.isAnnotationPresent(RuntimeVisible.class);
        boolean classOnlyVisible = RetentionExamples.class.isAnnotationPresent(ClassOnly.class);
        System.out.println("@Retention runtime visible: " + runtimeVisible);
        System.out.println("@Retention class visible through reflection: " + classOnlyVisible);
    }

    private static void printTypeUseAnnotation() throws ReflectiveOperationException {
        Method method = ApiController.class.getDeclaredMethod("createUser", String.class);
        Parameter parameter = method.getParameters()[0];
        Annotation[] annotations = parameter.getAnnotatedType().getAnnotations();
        System.out.println("@Target(TYPE_USE) on parameter type: " + Arrays.toString(annotations));
    }

    private static void printDecoratorStyleAnnotation() throws ReflectiveOperationException {
        Method method = BillingService.class.getDeclaredMethod("charge", String.class, int.class);
        Logged logged = method.getAnnotation(Logged.class);
        System.out.println("decorator/interceptor-style @Logged value: " + logged.value());
        System.out.println("decorated method still needs normal Java code: " + new BillingService().charge("acct-1", 2500));
    }

    private static void printGetterSetterStyleAnnotations() throws ReflectiveOperationException {
        boolean classGetter = Account.class.isAnnotationPresent(Getter.class);
        boolean fieldSetter = Account.class.getDeclaredField("displayName").isAnnotationPresent(Setter.class);
        Account account = new Account("Ada");
        account.changeDisplayName("Grace");
        System.out.println("getter-style @Getter metadata present: " + classGetter);
        System.out.println("setter-style @Setter metadata present: " + fieldSetter);
        System.out.println("@Getter/@Setter here are metadata only; explicit method output: " + account.displayName());
    }

    private static void printPackageAnnotation() {
        PackageMarker marker = ApiController.class.getPackage().getAnnotation(PackageMarker.class);
        System.out.println("@Target(PACKAGE) value: " + marker.value());
    }

    private static void printRecordComponentAnnotation() {
        RecordComponent component = AnnotatedUser.class.getRecordComponents()[0];
        RecordKey key = component.getAnnotation(RecordKey.class);
        System.out.println("@Target(RECORD_COMPONENT) on " + component.getName() + ": " + key.value());
    }

    private static void printTypeParameterAnnotation() {
        TypeVariable<Class<TypedRepository>> variable = TypedRepository.class.getTypeParameters()[0];
        TypeParameterRole role = variable.getAnnotation(TypeParameterRole.class);
        System.out.println("@Target(TYPE_PARAMETER) on " + variable.getName() + ": " + role.value());
    }

    private static void printConstructorProperties() throws ReflectiveOperationException {
        Constructor<BeanPoint> constructor = BeanPoint.class.getConstructor(int.class, int.class);
        ConstructorProperties properties = constructor.getAnnotation(ConstructorProperties.class);
        System.out.println("@ConstructorProperties names: " + Arrays.toString(properties.value()));
    }

    private static void printSourceOnlyMarkers() {
        @LocalOnly("loop-index") int localValue = NativeConstantExample.WIRE_FLAG;
        SerializableToken token = new SerializableToken("serial-value");
        System.out.println("@LocalOnly is source-only; local value: " + localValue);
        System.out.println("@Native constant value: " + NativeConstantExample.WIRE_FLAG);
        System.out.println("@Serial marker class still behaves normally: " + token.value());
    }
}
