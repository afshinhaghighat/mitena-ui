#!/usr/bin/env bash
# Builds the public site exactly as GitHub Pages serves it:
#   /<base>/               docs (Astro)
#   /<base>/apps/dashboard  React reference app (Vite)
#   /<base>/apps/storefront Astro reference app
#   /<base>/apps/reference  Vue and Angular reference screens
#   /<base>/storybook       React Storybook
# Usage: scripts/build-site.sh [base]   (default base: /motifspan-ui)
set -euo pipefail
BASE="${1:-/motifspan-ui}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
OUT="$ROOT/apps/docs/dist"

pnpm --dir "$ROOT" build
pnpm --dir "$ROOT/examples/acme-extension" build
DOCS_BASE="$BASE" pnpm --dir "$ROOT/apps/docs" build
BASE="$BASE/apps/dashboard/" OUT_DIR="$OUT/apps/dashboard" pnpm --dir "$ROOT/apps/dashboard" build
BASE="$BASE/apps/storefront" OUT_DIR="$OUT/apps/storefront" pnpm --dir "$ROOT/apps/storefront" build
OUT_DIR="$OUT/apps/reference" pnpm --dir "$ROOT/apps/reference" build
pnpm --dir "$ROOT/packages/react" build-storybook
rm -rf "$OUT/storybook" && cp -R "$ROOT/packages/react/storybook-static" "$OUT/storybook"
touch "$OUT/.nojekyll"
echo "Site ready in $OUT (base $BASE)"
