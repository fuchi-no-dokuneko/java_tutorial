#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=common.sh
source "$SCRIPT_DIR/common.sh"

cleanup() {
  "$SCRIPT_DIR/reset_exercises.sh" all >/dev/null
}
trap cleanup EXIT

"$SCRIPT_DIR/apply_answers.sh" all
"$SCRIPT_DIR/compile.sh" all

for lesson in "${LESSONS[@]}"; do
  "$SCRIPT_DIR/run.sh" "$lesson" verify
done

cleanup
trap - EXIT
printf 'All answer verifiers passed; exercises have been reset to stubs.\n'
