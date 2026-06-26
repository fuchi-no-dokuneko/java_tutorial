#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SITE_ROOT="$ROOT/cloudflare-pages"

cd "$SITE_ROOT"
npm run build
exec node scripts/serve-dist.mjs --host "${HOST:-0.0.0.0}" --port "${PORT:-8080}"
