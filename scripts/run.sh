#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=common.sh
source "$SCRIPT_DIR/common.sh"

lesson="${1:-lesson_1}"
mode="${2:-demo}"
if (($# > 0)); then shift; fi
if (($# > 0)); then shift; fi

run_lesson_6() {
  case "$mode" in
    demo)
      (cd "$ROOT/lesson_6" && "$MAVEN_BIN" -q -DskipTests spring-boot:run \
        -Dspring-boot.run.main-class=tutorial.lesson6.hello.BootHelloDemo)
      ;;
    exercise)
      (cd "$ROOT/lesson_6" && "$MAVEN_BIN" -q -DskipTests spring-boot:run \
        -Dspring-boot.run.main-class=tutorial.lesson6.hello.ExerciseRunner)
      ;;
    verify)
      (cd "$ROOT/lesson_6" && "$MAVEN_BIN" -q test)
      ;;
    serve)
      printf 'Spring Boot hello app: http://%s:%s/\n' "${SERVER_ADDRESS:-0.0.0.0}" "${SERVER_PORT:-8080}"
      printf 'Loopback URL: http://127.0.0.1:%s/\n' "${SERVER_PORT:-8080}"
      (cd "$ROOT/lesson_6" && SERVER_ADDRESS="${SERVER_ADDRESS:-0.0.0.0}" SERVER_PORT="${SERVER_PORT:-8080}" \
        "$MAVEN_BIN" -q -DskipTests spring-boot:run \
        -Dspring-boot.run.main-class=tutorial.lesson6.hello.SpringHelloApplication)
      ;;
    *)
      printf 'Unknown run target: %s %s\n' "$lesson" "$mode" >&2
      printf 'Usage: scripts/run.sh lesson_6 demo|exercise|verify|serve\n' >&2
      return 2
      ;;
  esac
}

if [[ "$lesson" == "lesson_6" ]]; then
  run_lesson_6 "$@"
  exit
fi

main_class() {
  case "$lesson:$mode" in
    lesson_1:demo) printf '%s\n' tutorial.lesson1.demo.OopDemo ;;
    lesson_1:exercise) printf '%s\n' tutorial.lesson1.exercise.ExerciseRunner ;;
    lesson_1:verify) printf '%s\n' tutorial.lesson1.exercise.AnswerVerifier ;;
    lesson_2:demo) printf '%s\n' tutorial.lesson2.demo.DecoratorDemo ;;
    lesson_2:exercise) printf '%s\n' tutorial.lesson2.exercise.ExerciseRunner ;;
    lesson_2:verify) printf '%s\n' tutorial.lesson2.exercise.AnswerVerifier ;;
    lesson_3:demo) printf '%s\n' tutorial.lesson3.demo.ThreadingDemo ;;
    lesson_3:exercise) printf '%s\n' tutorial.lesson3.exercise.ExerciseRunner ;;
    lesson_3:verify) printf '%s\n' tutorial.lesson3.exercise.AnswerVerifier ;;
    lesson_4:demo) printf '%s\n' tutorial.lesson4.demo.EdgeDetectDemo ;;
    lesson_4:exercise) printf '%s\n' tutorial.lesson4.exercise.ExerciseRunner ;;
    lesson_4:verify) printf '%s\n' tutorial.lesson4.exercise.AnswerVerifier ;;
    lesson_5:demo) printf '%s\n' tutorial.lesson5.demo.AnnotationUseDemo ;;
    lesson_5:exercise) printf '%s\n' tutorial.lesson5.exercise.ExerciseRunner ;;
    lesson_5:verify) printf '%s\n' tutorial.lesson5.exercise.AnswerVerifier ;;
    *)
      printf 'Unknown run target: %s %s\n' "$lesson" "$mode" >&2
      printf 'Usage: scripts/run.sh lesson_1 demo|exercise|verify\n' >&2
      return 2
      ;;
  esac
}

main="$(main_class)"
"$SCRIPT_DIR/compile.sh" "$lesson"
mkdir -p "$OUTPUT_ROOT"
"$JAVA_BIN" -Dtutorial.output="$OUTPUT_ROOT" -cp "$BUILD_ROOT/$lesson" "$main" "$@"
