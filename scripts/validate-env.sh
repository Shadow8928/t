#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
env_file="${1:-$root/.env}"

echo "Checking env file: $env_file"

if [[ ! -f "$env_file" ]]; then
  echo "FAIL: $env_file missing. Run ./scripts/setup-supabase-env.sh then paste Supabase Project URL + anon key."
  exit 1
fi

# shellcheck disable=SC1090
set -a
# shellcheck source=/dev/null
source "$env_file"
set +a

fail=0
require() {
  local name="$1"
  local val="${!name-}"
  if [[ -z "$val" ]]; then
    echo "FAIL: $name is empty"
    fail=1
    return
  fi
  if [[ "$val" == *"your-anon"* || "$val" == *"YOUR_PROJECT"* || "$val" == *"PLACEHOLDER"* ]]; then
    echo "FAIL: $name still looks like a placeholder ($val)"
    fail=1
    return
  fi
  echo "OK: $name set"
}

require VITE_SUPABASE_URL
require VITE_SUPABASE_ANON_KEY

if [[ -n "${SUPABASE_SERVICE_ROLE_KEY-}" && "$SUPABASE_SERVICE_ROLE_KEY" != *"your-service-role"* ]]; then
  echo "NOTE: SUPABASE_SERVICE_ROLE_KEY is set — keep it server-side only; never ship to Vite/iOS clients."
fi

ios_secrets="$root/apps/ios/Config/Secrets.xcconfig"
if [[ -f "$ios_secrets" ]]; then
  if grep -q 'YOUR_PROJECT\|your-anon' "$ios_secrets"; then
    echo "FAIL: $ios_secrets still has placeholders"
    fail=1
  else
    echo "OK: iOS Secrets.xcconfig present and non-placeholder"
  fi
else
  echo "WARN: $ios_secrets missing — run ./scripts/setup-supabase-env.sh or ./scripts/sync-ios-secrets-from-env.sh"
fi

if [[ "$fail" -ne 0 ]]; then
  echo ""
  echo "Paste from Supabase Dashboard → Project Settings → API:"
  echo "  VITE_SUPABASE_URL      = Project URL"
  echo "  VITE_SUPABASE_ANON_KEY = anon public key"
  echo "Then: ./scripts/sync-ios-secrets-from-env.sh  (same values → Secrets.xcconfig)"
  exit 1
fi

echo "Env validation passed."
