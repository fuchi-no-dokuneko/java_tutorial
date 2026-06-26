#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=common.sh
source "$SCRIPT_DIR/common.sh"

compile_lesson() {
  local lesson="$1"
  local output="$BUILD_ROOT/$lesson"
  local source_list="$ROOT/build/$lesson.sources"

  if [[ -f "$ROOT/$lesson/pom.xml" ]]; then
    (cd "$ROOT/$lesson" && "$MAVEN_BIN" -q -DskipTests test-compile)
    printf 'Compiled %s with Maven into %s\n' "$lesson" "$ROOT/$lesson/target"
    return 0
  fi

  rm -rf "$output"
  mkdir -p "$output" "$ROOT/build"
  : > "$source_list"

  local source_dir
  for source_dir in "$ROOT/$lesson/src/demo/java" "$ROOT/$lesson/src/exercise/java" "$ROOT/$lesson/playground/src/java"; do
    if [[ -d "$source_dir" ]]; then
      find "$source_dir" -type f -name '*.java' >> "$source_list"
    fi
  done

  sort -u -o "$source_list" "$source_list"
  if [[ ! -s "$source_list" ]]; then
    printf 'No Java sources found for %s\n' "$lesson"
    return 0
  fi

  "$JAVAC_BIN" --release "$JAVA_RELEASE" -d "$output" @"$source_list"
  printf 'Compiled %s into %s\n' "$lesson" "$output"
}

target="${1:-all}"
selected_lessons "$target" > /dev/null

while IFS= read -r lesson; do
  compile_lesson "$lesson"
done < <(selected_lessons "$target")
