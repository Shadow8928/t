#!/usr/bin/env bash
# Apply migrations + deploy edge functions to a linked hosted project.
# Requires: supabase CLI login + docker (for some commands) OR linked remote.
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

if ! command -v supabase >/dev/null 2>&1 && ! npx supabase --version >/dev/null 2>&1; then
  echo "Install Supabase CLI: https://supabase.com/docs/guides/cli"
  exit 1
fi

run() {
  if command -v supabase >/dev/null 2>&1; then supabase "$@"; else npx supabase "$@"; fi
}

echo "Pushing DB migrations…"
run db push
echo "Deploying Edge Functions…"
run functions deploy complete-expired-timers
run functions deploy drain-notifications
run functions deploy generate-occurrences
echo "Done. Clients still need VITE_SUPABASE_* / iOS Secrets.xcconfig with anon key."
