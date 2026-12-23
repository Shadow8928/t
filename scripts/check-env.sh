#!/usr/bin/env bash
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"
echo "Node: $(node -v)"
echo "pnpm: $(pnpm -v)"
if [[ -f .env ]]; then
  echo ".env present (not printing values)"
else
  echo ".env missing — run ./scripts/setup-supabase-env.sh"
fi
if [[ -f apps/ios/Config/Secrets.xcconfig ]]; then
  echo "iOS Secrets.xcconfig present (not printing values)"
else
  echo "iOS Secrets.xcconfig missing — run ./scripts/setup-supabase-env.sh"
fi
command -v docker >/dev/null && echo "Docker: $(docker --version)" || echo "Docker: not available (hosted Dashboard keys required)"
command -v supabase >/dev/null && echo "supabase CLI present" || echo "supabase CLI: use npx supabase"
echo "Validate placeholders: ./scripts/validate-env.sh"
echo "Push migrations (linked project): ./scripts/supabase-push.sh"
