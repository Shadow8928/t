#!/usr/bin/env bash
# Build System Linux .deb via Tauri (privacy-first — no analytics in the package).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> Building shared packages"
pnpm -r --filter=./packages/* build

echo "==> Ensuring Tauri icons"
python3 "$ROOT/scripts/ensure-tauri-icons.py"

echo "==> Tauri deb bundle"
pnpm --filter @system/desktop tauri:deb

OUT_DIR="$ROOT/apps/desktop/src-tauri/target/release/bundle/deb"
echo "==> Looking for .deb under $OUT_DIR"
if [[ -d "$OUT_DIR" ]]; then
  find "$OUT_DIR" -name '*.deb' -print
  echo
  echo "Install with:"
  echo "  sudo dpkg -i $OUT_DIR/System_*_amd64.deb"
else
  echo "No deb directory found — see docs/LINUX_DEB.md" >&2
  exit 1
fi
