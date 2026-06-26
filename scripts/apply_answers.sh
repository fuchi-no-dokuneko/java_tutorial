#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=common.sh
source "$SCRIPT_DIR/common.sh"

target="${1:-all}"
selected_lessons "$target" > /dev/null

while IFS= read -r lesson; do
  copy_java_tree "$ROOT/$lesson/answers/java" "$ROOT/$lesson/src/exercise/java"
  printf 'Applied answers for %s\n' "$lesson"
done < <(selected_lessons "$target")
