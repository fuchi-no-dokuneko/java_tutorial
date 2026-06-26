# Learner Workbook: Lesson 5 Java `@` Annotations

This workbook is designed to take about two hours. The goal is to understand what Java annotations are, how annotation declarations work, where annotations can be placed, and how runtime reflection can read them.

## What You Should Understand By The End

- `@Something` attaches metadata to Java program elements.
- `public @interface Name` declares a new annotation type.
- Meta-annotations such as `@Retention` and `@Target` control where annotation metadata exists and where it can be used.
- Runtime reflection can read only annotations retained with `RetentionPolicy.RUNTIME`.
- Repeatable annotations are read with `getAnnotationsByType`.
- `@Inherited` applies only to class annotations, not method annotations.
- `@Target(TYPE_USE)` lets annotations appear inside types, such as a method parameter's annotated type.
- Decorator/interceptor annotations such as `@Logged` or `@Decorates` are metadata until framework code interprets them.
- Getter/setter annotations such as Lombok-style `@Getter` and `@Setter` require an annotation processor or framework; in this repo they are intentionally metadata only.
- Package annotations use `package-info.java`.
- Record component and type-parameter annotations have their own reflection APIs.

## 0-15 Minutes: Run And Inventory

Run:

```bash
scripts/reset_exercises.sh lesson_5
scripts/run.sh lesson_5 demo
scripts/run.sh lesson_5 exercise
```

Before opening the source, write down every `@` name printed or implied by the output. Group them into:

- built-in Java annotations
- custom course annotations
- meta-annotations that configure other annotations
- annotations read through reflection
- decorator/interceptor metadata
- getter/setter-style metadata

## 15-35 Minutes: Built-In Annotation Tour

Open:

- `JsonHandler.java`
- `RequestHandler.java`
- `AnnotationUtilities.java`

Find these examples:

- `@Override`: asks the compiler to prove a method overrides or implements another method.
- `@FunctionalInterface`: asks the compiler to prove an interface has one abstract method.
- `@SafeVarargs`: documents and checks safer use of generic varargs.
- `@SuppressWarnings`: suppresses selected compiler warnings at a narrow scope.
- `@Deprecated`: marks an API as old and exposes metadata such as `since` and `forRemoval`.

For each one, answer: is this used by the compiler, tools, runtime reflection, or some combination?

## 35-55 Minutes: Custom Annotation Declarations

Open:

- `Route.java`
- `Trace.java`
- `Role.java`
- `Roles.java`
- `Audited.java`
- `NonBlank.java`
- `Getter.java`
- `Setter.java`
- `Logged.java`
- `PackageMarker.java`
- `RecordKey.java`
- `TypeParameterRole.java`

Study the `@interface` syntax. Annotation methods such as `String path();` are not normal methods with bodies; they declare annotation elements.

Focus on these meta-annotations:

- `@Retention(RetentionPolicy.RUNTIME)`: reflection can read it at runtime.
- `@Retention(RetentionPolicy.CLASS)`: stored in class files but not visible through normal runtime reflection.
- `@Target(ElementType.METHOD)`: restricts where the annotation can be used.
- `@Documented`: tells Javadoc to include the annotation in generated docs.
- `@Inherited`: subclasses can see class-level annotation metadata.
- `@Repeatable`: lets the same annotation appear more than once.
- `@Target(PACKAGE)`: used through `package-info.java`.
- `@Target(RECORD_COMPONENT)`: used on record components and read with record reflection.
- `@Target(TYPE_PARAMETER)`: used on generic type parameter declarations.

## 55-75 Minutes: Reflection Trace

Open `AnnotationUseDemo.java`.

Trace these reflection calls:

- `type.getAnnotations()`
- `type.getAnnotation(Audited.class)`
- `method.getAnnotation(Route.class)`
- `type.getAnnotationsByType(Role.class)`
- `method.getParameters()[0].getAnnotatedType().getAnnotations()`
- `type.getPackage().getAnnotation(PackageMarker.class)`
- `recordType.getRecordComponents()`
- `type.getTypeParameters()`

Answer these questions:

- Why is `@ClassOnly` not visible through `isAnnotationPresent` at runtime?
- Why does `AdminController` see `@Audited` even though it does not declare it?
- Why does `@Role` need both `Role` and `Roles`?
- Why is type-use reflection different from parameter annotation reflection?
- Why does `@Getter` not generate a getter in this repo?
- What would need to exist for `@Decorates` to actually wrap a method call?
- Why do package annotations live in a special file rather than a normal class?

## 75-105 Minutes: Implement In Rounds

Edit `src/exercise/java/tutorial/lesson5/exercise/AnnotationExplorer.java`.

Round 1:

- Implement `annotationSimpleNames`.
- Use `type.getAnnotations()`.
- Sort names to keep output deterministic.

Round 2:

- Implement `endpointSummary`.
- Find a method by name and read `@Endpoint`.
- Return `<missing>` when either the method or annotation is absent.

Round 3:

- Implement `permissionValues`.
- Use `getAnnotationsByType(Permission.class)`, not only `getAnnotation(Permissions.class)`.

Round 4:

- Implement `inheritedRuntimeCheck`.
- Confirm `UserService` inherits `@RuntimeCheck` from `BaseService`.

Round 5:

- Implement `typeUseHintsOnFirstParameter`.
- Inspect `parameter.getAnnotatedType().getAnnotations()`.

Round 6:

- Implement `deprecatedSummary`.
- Read `@Deprecated.since()` and `@Deprecated.forRemoval()`.

Round 7:

- Implement `decoratorName`.
- Read `@Decorates` from a method.
- Remember: the annotation does not decorate by itself.

Round 8:

- Implement `hasGetterSetterMetadata`.
- Read `@AutoGetter` on the class and `@AutoSetter` on the field.
- Remember: the annotations do not generate code in this repo.

Round 9:

- Implement `packageMarkerValue`.
- Read the package annotation from `package-info.java`.

Round 10:

- Implement `recordComponentColumn`.
- Use `recordType.getRecordComponents()`.

Round 11:

- Implement `typeParameterTags`.
- Use `type.getTypeParameters()`.

## 105-115 Minutes: Verify Answers

Run:

```bash
scripts/apply_answers.sh lesson_5
scripts/run.sh lesson_5 verify
scripts/reset_exercises.sh lesson_5
```

The verifier checks missing methods, missing annotations, repeatable annotations, inherited annotations, type-use annotations, non-deprecated methods, decorator metadata, getter/setter metadata, package annotations, record component annotations, and type-parameter annotations.

## 115-120 Minutes: Annotation Design Drill

Design one annotation for a real project you know. Decide:

- Where can it be used?
- Should it be visible at runtime?
- Should it be repeatable?
- Who reads it: compiler, framework, test, documentation tool, or runtime code?
- Would an explicit method call be clearer than metadata?
