#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=common.sh
source "$SCRIPT_DIR/common.sh"

rm -rf "$ROOT/build" "$ROOT/lesson_6/target"
printf 'Removed %s/build and %s/lesson_6/target\n' "$ROOT" "$ROOT"
