#!/usr/bin/env bash
# Archive and export System.ipa on macOS with Xcode.
# Linux / this cloud VM cannot produce a signed IPA — do not run expecting one.
#
# Usage (from repo root, on macOS):
#   ./scripts/build-ios-ipa.sh                  # ad-hoc (default)
#   ./scripts/build-ios-ipa.sh development
#   ./scripts/build-ios-ipa.sh app-store
#   ./scripts/build-ios-ipa.sh archive-only     # no certs: .xcarchive zip only
#
# Env (optional):
#   DEVELOPMENT_TEAM   Apple Team ID (required for signed export unless set in Xcode)
#   EXPORT_OPTIONS     Path to a custom ExportOptions.plist (overrides method default)
#   OUTPUT_DIR         Default: <repo>/artifacts/ios
#   BUILD_DIR          Default: <repo>/apps/ios/build
#   CONFIGURATION      Default: Release
#
# Output:
#   Signed:   $OUTPUT_DIR/System.ipa
#   Unsigned: $OUTPUT_DIR/System.xcarchive.zip  (archive-only / missing certs path)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
PROJECT="$ROOT/apps/ios/System.xcodeproj"
SCHEME="System"
CONFIGURATION="${CONFIGURATION:-Release}"
BUILD_DIR="${BUILD_DIR:-$ROOT/apps/ios/build}"
OUTPUT_DIR="${OUTPUT_DIR:-$ROOT/artifacts/ios}"
ARCHIVE_PATH="$BUILD_DIR/System.xcarchive"
EXPORT_DIR="$BUILD_DIR/export"
METHOD="${1:-ad-hoc}"

die() { echo "error: $*" >&2; exit 1; }

if [[ "$(uname -s)" != "Darwin" ]]; then
  cat >&2 <<'EOF'
error: iOS IPA builds require macOS with Xcode.

This environment is not macOS. Options:
  1. Run on a Mac:  ./scripts/build-ios-ipa.sh ad-hoc
  2. GitHub Actions workflow_dispatch: .github/workflows/ios-ipa.yml (needs Apple signing secrets)
  3. Self-hosted Mac Cursor worker: agent worker start, then re-run this task there

No .ipa binary is produced on Linux. See docs/IOS_BUILD.md.
EOF
  exit 1
fi

command -v xcodebuild >/dev/null 2>&1 || die "xcodebuild not found — install Xcode from the App Store and run: xcode-select -s /Applications/Xcode.app"
[[ -d "$PROJECT" ]] || die "missing project: $PROJECT"

mkdir -p "$BUILD_DIR" "$OUTPUT_DIR"

case "$METHOD" in
  development|dev)
    METHOD=development
    DEFAULT_EXPORT="$ROOT/apps/ios/ExportOptions/Development.plist"
    ;;
  ad-hoc|adhoc|ad_hoc)
    METHOD=ad-hoc
    DEFAULT_EXPORT="$ROOT/apps/ios/ExportOptions/AdHoc.plist"
    ;;
  app-store|appstore|app-store-connect)
    METHOD=app-store
    DEFAULT_EXPORT="$ROOT/apps/ios/ExportOptions/AppStore.plist"
    ;;
  archive-only|unsigned|xcarchive)
    METHOD=archive-only
    DEFAULT_EXPORT=""
    ;;
  *)
    die "unknown method '$METHOD' (use: development | ad-hoc | app-store | archive-only)"
    ;;
esac

EXPORT_OPTIONS="${EXPORT_OPTIONS:-$DEFAULT_EXPORT}"

TEAM_ARGS=()
if [[ -n "${DEVELOPMENT_TEAM:-}" ]]; then
  TEAM_ARGS+=(DEVELOPMENT_TEAM="$DEVELOPMENT_TEAM")
fi

echo "==> Cleaning previous archive/export under $BUILD_DIR"
rm -rf "$ARCHIVE_PATH" "$EXPORT_DIR"

echo "==> Archiving scheme $SCHEME ($CONFIGURATION) → $ARCHIVE_PATH"
# CODE_SIGNING_ALLOWED=NO only for archive-only when explicitly requested via
# ALLOW_UNSIGNED_ARCHIVE=1; default archive still uses the Mac's signing identity.
ARCHIVE_EXTRA=()
if [[ "$METHOD" == "archive-only" && "${ALLOW_UNSIGNED_ARCHIVE:-0}" == "1" ]]; then
  echo "    ALLOW_UNSIGNED_ARCHIVE=1 — building archive without code signing"
  ARCHIVE_EXTRA+=(CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO CODE_SIGN_IDENTITY="")
fi

xcodebuild archive \
  -project "$PROJECT" \
  -scheme "$SCHEME" \
  -configuration "$CONFIGURATION" \
  -archivePath "$ARCHIVE_PATH" \
  -destination "generic/platform=iOS" \
  -allowProvisioningUpdates \
  "${TEAM_ARGS[@]+"${TEAM_ARGS[@]}"}" \
  "${ARCHIVE_EXTRA[@]+"${ARCHIVE_EXTRA[@]}"}" \
  | tee "$BUILD_DIR/archive.log"

[[ -d "$ARCHIVE_PATH" ]] || die "archive failed — see $BUILD_DIR/archive.log"

if [[ "$METHOD" == "archive-only" ]]; then
  ZIP_OUT="$OUTPUT_DIR/System.xcarchive.zip"
  echo "==> No IPA export (archive-only). Zipping archive → $ZIP_OUT"
  rm -f "$ZIP_OUT"
  (cd "$BUILD_DIR" && zip -ry "$ZIP_OUT" "System.xcarchive")
  echo ""
  echo "Wrote unsigned/partial artifact: $ZIP_OUT"
  echo "This is NOT an installable IPA. On a signed Mac/CI run:"
  echo "  DEVELOPMENT_TEAM=XXXXXXXXXX ./scripts/build-ios-ipa.sh ad-hoc"
  exit 0
fi

[[ -f "$EXPORT_OPTIONS" ]] || die "ExportOptions plist not found: $EXPORT_OPTIONS"

# Inject TEAM_ID into a temp ExportOptions when DEVELOPMENT_TEAM is set and
# the template still has YOUR_TEAM_ID.
TMP_EXPORT="$EXPORT_OPTIONS"
CLEANUP_EXPORT=0
if [[ -n "${DEVELOPMENT_TEAM:-}" ]] && grep -q 'YOUR_TEAM_ID' "$EXPORT_OPTIONS"; then
  TMP_EXPORT="$(mktemp -t SystemExportOptions.XXXXXX).plist"
  CLEANUP_EXPORT=1
  sed "s/YOUR_TEAM_ID/${DEVELOPMENT_TEAM}/g" "$EXPORT_OPTIONS" > "$TMP_EXPORT"
fi

echo "==> Exporting IPA ($METHOD) with $TMP_EXPORT"
set +e
xcodebuild -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportPath "$EXPORT_DIR" \
  -exportOptionsPlist "$TMP_EXPORT" \
  -allowProvisioningUpdates \
  "${TEAM_ARGS[@]+"${TEAM_ARGS[@]}"}" \
  2>&1 | tee "$BUILD_DIR/export.log"
EXPORT_STATUS=${PIPESTATUS[0]}
set -e

if [[ "$CLEANUP_EXPORT" -eq 1 ]]; then
  rm -f "$TMP_EXPORT"
fi

IPA_SRC="$(find "$EXPORT_DIR" -maxdepth 1 -name '*.ipa' -print -quit 2>/dev/null || true)"
if [[ "$EXPORT_STATUS" -ne 0 || -z "$IPA_SRC" ]]; then
  echo ""
  echo "IPA export failed (signing / provisioning). Falling back to archive zip."
  echo "See $BUILD_DIR/export.log"
  ZIP_OUT="$OUTPUT_DIR/System.xcarchive.zip"
  rm -f "$ZIP_OUT"
  (cd "$BUILD_DIR" && zip -ry "$ZIP_OUT" "System.xcarchive")
  echo "Wrote fallback (not installable as IPA): $ZIP_OUT"
  echo "Fix: set DEVELOPMENT_TEAM, install certs/profiles, or use Xcode Organizer."
  exit 2
fi

IPA_DEST="$OUTPUT_DIR/System.ipa"
cp -f "$IPA_SRC" "$IPA_DEST"
echo ""
echo "Installable IPA: $IPA_DEST"
ls -lh "$IPA_DEST"
