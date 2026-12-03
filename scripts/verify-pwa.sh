#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
dist="$root/apps/desktop/dist"

echo "Verifying production PWA artifacts in $dist"
test -f "$dist/index.html"
test -f "$dist/manifest.webmanifest"
test -f "$dist/sw.js"
test -f "$dist/icons/icon-192.png"
test -f "$dist/icons/icon-512.png"
test -f "$dist/branding/system-logo.png"

grep -q '"name":"System"' "$dist/manifest.webmanifest" || grep -q '"name": "System"' "$dist/manifest.webmanifest"
grep -q 'icon-192' "$dist/manifest.webmanifest"
grep -q 'icon-512' "$dist/manifest.webmanifest"
grep -q 'standalone' "$dist/manifest.webmanifest"

echo "PWA installability checks passed."
