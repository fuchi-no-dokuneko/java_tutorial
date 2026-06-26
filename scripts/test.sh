#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

"$SCRIPT_DIR/compile.sh" all
"$SCRIPT_DIR/run.sh" lesson_1 exercise
"$SCRIPT_DIR/run.sh" lesson_2 exercise
"$SCRIPT_DIR/run.sh" lesson_3 exercise
"$SCRIPT_DIR/run.sh" lesson_4 exercise
"$SCRIPT_DIR/run.sh" lesson_4 demo
"$SCRIPT_DIR/run.sh" lesson_5 exercise
"$SCRIPT_DIR/run.sh" lesson_5 demo
"$SCRIPT_DIR/run.sh" lesson_6 exercise
"$SCRIPT_DIR/run.sh" lesson_6 demo
