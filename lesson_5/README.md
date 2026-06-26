# Lesson 5: Java `@` Annotations

This lesson explains what the `@` symbol means in Java and shows the major places it appears: built-in annotations, custom annotations, meta-annotations, repeatable annotations, type-use annotations, package annotations, record component annotations, type-parameter annotations, decorator/interceptor-style annotations, getter/setter-style annotations, reflection, and `@interface` annotation declarations.

## 120-Minute Plan

| Minutes | Activity |
| --- | --- |
| 0-15 | Run the demo and list every visible `@` usage. |
| 15-35 | Read built-in annotations: `@Override`, `@Deprecated`, `@SuppressWarnings`, `@SafeVarargs`, and `@FunctionalInterface`. |
| 35-55 | Read custom annotations and meta-annotations: `@interface`, `@Retention`, `@Target`, `@Documented`, `@Inherited`, and `@Repeatable`. |
| 55-75 | Trace runtime reflection over classes, methods, parameters, annotated types, packages, record components, and type parameters. |
| 75-105 | Implement the annotation reflection exercise in `AnnotationExplorer`. |
| 105-115 | Apply answers and run the verifier. |
| 115-120 | Discuss when annotations are useful and when explicit code is clearer. |

## Exercise

Use `workbook.md` for the full two-hour learner path. It includes annotation-reading drills, implementation rounds, and edge-case checks.

Edit `src/exercise/java/tutorial/lesson5/exercise/AnnotationExplorer.java`.

Functions to implement:

- `annotationSimpleNames`
- `endpointSummary`
- `permissionValues`
- `inheritedRuntimeCheck`
- `typeUseHintsOnFirstParameter`
- `deprecatedSummary`
- `decoratorName`
- `hasGetterSetterMetadata`
- `packageMarkerValue`
- `recordComponentColumn`
- `typeParameterTags`

The lesson compiles before implementation. After applying answers, run `scripts/run.sh lesson_5 verify` to check reflection, repeatable annotations, inherited annotations, type-use annotations, deprecated metadata, decorator-style metadata, getter/setter-style metadata, package annotations, record component annotations, and type-parameter annotations.
