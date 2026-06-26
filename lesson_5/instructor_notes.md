# Instructor Notes: Lesson 5 Java `@` Annotations

## Session Goal

Teach annotations as metadata attached to Java declarations and types. Learners should understand common built-in annotations, how custom annotations are declared, how meta-annotations constrain them, how frameworks use reflection to read them, and why getter/setter annotations usually need annotation processors.

## Learning Outcomes

By the end of 120 minutes, learners should be able to:

- Explain the difference between using an annotation and declaring one with `@interface`.
- Explain `@Retention`, `@Target`, `@Inherited`, and `@Repeatable`.
- Read annotation attributes through reflection.
- Explain why not all annotations are visible at runtime.
- Use built-in annotations correctly without treating them as magic comments.
- Explain decorator/interceptor annotations and getter/setter annotations as metadata-driven framework patterns.

## Before Class

Run:

```bash
scripts/reset_exercises.sh lesson_5
scripts/run.sh lesson_5 demo
scripts/run.sh lesson_5 exercise
```

Know the key files:

- `src/demo/java/tutorial/lesson5/demo/AnnotationUseDemo.java`
- `src/demo/java/tutorial/lesson5/demo/AnnotationUtilities.java`
- `src/demo/java/tutorial/lesson5/demo/Route.java`
- `src/demo/java/tutorial/lesson5/demo/Role.java`
- `src/demo/java/tutorial/lesson5/demo/Logged.java`
- `src/demo/java/tutorial/lesson5/demo/Getter.java`
- `src/demo/java/tutorial/lesson5/demo/Setter.java`
- `src/exercise/java/tutorial/lesson5/exercise/AnnotationExplorer.java`

## Teaching Flow

| Time | Segment | Instructor Moves |
| --- | --- | --- |
| 0-15 | Demo run | Run the demo, then ask learners to classify every `@` they saw. |
| 15-35 | Built-ins | Explain annotations checked by the compiler versus annotations read at runtime. |
| 35-55 | Annotation declarations | Open `@interface` files and explain annotation elements and meta-annotations. |
| 55-75 | Reflection | Trace how class, method, repeatable, inherited, and type-use annotations are read. |
| 75-105 | Exercise | Learners implement `AnnotationExplorer` in staged rounds. |
| 105-115 | Verify | Apply answers and run `scripts/run.sh lesson_5 verify`. |
| 115-120 | Design discussion | Ask when annotations are useful and when explicit code is better. |

## Teaching Script

Use this framing:

"The `@` symbol does not run code by itself. It attaches metadata. Something else must care: the compiler, Javadoc, a framework, an annotation processor, or runtime reflection."

Important distinctions:

- `@Override` is useful even though runtime code does not read it.
- `@Deprecated` is visible to tools and can also be reflected.
- `@Retention` determines whether runtime reflection can see an annotation.
- `@Target` prevents annotations from being placed on the wrong program element.
- `@Repeatable` changes how multiple copies are stored and retrieved.
- `@Inherited` is narrow: it only works for class annotations through class inheritance.
- Decorator/interceptor annotations such as `@Logged` are metadata; an interceptor or proxy must read them to add behavior.
- Getter/setter annotations such as Lombok-style `@Getter` and `@Setter` need an annotation processor to generate methods. In this repo they are metadata only, so explicit methods still exist.

## Exercise Guidance

Learners edit `AnnotationExplorer.java`.

Give hints in this order:

- `getAnnotations()` returns runtime-visible annotations, including inherited class annotations.
- Repeatable annotations should be read with `getAnnotationsByType`.
- Missing method and missing annotation are different edge cases but both return `<missing>` in this exercise.
- Type-use annotations are found through `getAnnotatedType`, not plain `getAnnotations` on the parameter.
- `@Deprecated` has attributes; it is not only a marker.
- Package annotations are read from a package object and declared in `package-info.java`.
- Record component annotations are read from `RecordComponent`.
- Type parameter annotations are read from generic declarations such as `Class.getTypeParameters`.

## Common Mistakes

- Assuming every annotation is visible at runtime.
- Using `getDeclaredAnnotations()` and missing inherited annotations.
- Reading only the repeatable container annotation instead of `getAnnotationsByType`.
- Looking for type-use annotations on `Parameter.getAnnotations()`.
- Treating annotations as behavior instead of metadata that another tool or runtime code interprets.
- Assuming Lombok-style annotations generate methods without Lombok or an annotation processor.
- Assuming decorator annotations wrap methods without proxy/interceptor code.
