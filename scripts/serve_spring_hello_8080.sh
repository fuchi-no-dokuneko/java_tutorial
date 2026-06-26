#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

SERVER_ADDRESS="${SERVER_ADDRESS:-0.0.0.0}" SERVER_PORT="${SERVER_PORT:-8080}" \
  "$SCRIPT_DIR/run.sh" lesson_6 serve
