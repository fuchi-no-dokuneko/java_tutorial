#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONF="${TUTORIAL_CONF:-$ROOT/tutorial.conf}"

if [[ -f "$CONF" ]]; then
  # shellcheck source=/dev/null
  source "$CONF"
fi

JAVA_BIN="${JAVA_BIN:-java}"
JAVAC_BIN="${JAVAC_BIN:-javac}"
MAVEN_BIN="${MAVEN_BIN:-mvn}"
JAVA_RELEASE="${JAVA_RELEASE:-21}"
BUILD_DIR="${BUILD_DIR:-build/classes}"
OUTPUT_DIR="${OUTPUT_DIR:-build/out}"
LESSONS=(lesson_1 lesson_2 lesson_3 lesson_4 lesson_5 lesson_6)

path_from_root() {
  case "$1" in
    /*) printf '%s\n' "$1" ;;
    *) printf '%s/%s\n' "$ROOT" "$1" ;;
  esac
}

BUILD_ROOT="$(path_from_root "$BUILD_DIR")"
OUTPUT_ROOT="$(path_from_root "$OUTPUT_DIR")"

is_lesson() {
  local wanted="$1"
  local lesson
  for lesson in "${LESSONS[@]}"; do
    [[ "$lesson" == "$wanted" ]] && return 0
  done
  return 1
}

selected_lessons() {
  local target="${1:-all}"
  if [[ "$target" == "all" ]]; then
    printf '%s\n' "${LESSONS[@]}"
    return 0
  fi
  if is_lesson "$target"; then
    printf '%s\n' "$target"
    return 0
  fi
  printf 'Unknown lesson: %s\n' "$target" >&2
  printf 'Use one of: all %s\n' "${LESSONS[*]}" >&2
  return 2
}

copy_java_tree() {
  local from="$1"
  local to="$2"
  if [[ ! -d "$from" ]]; then
    printf 'Missing source tree: %s\n' "$from" >&2
    return 1
  fi
  while IFS= read -r -d '' file; do
    local rel="${file#"$from"/}"
    mkdir -p "$to/$(dirname "$rel")"
    cp "$file" "$to/$rel"
  done < <(find "$from" -type f -name '*.java' -print0)
}
