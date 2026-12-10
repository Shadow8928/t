#!/usr/bin/env bash
# Scaffold desktop .env + iOS Secrets.xcconfig from examples (does not invent keys).
set -euo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
cd "$root"

echo "System — Supabase client env scaffold"
echo ""

if [[ ! -f .env ]]; then
  cp .env.example .env
  echo "Created .env from .env.example"
else
  echo ".env already exists (left unchanged)"
fi

ios_example="apps/ios/Config/Secrets.xcconfig.example"
ios_secrets="apps/ios/Config/Secrets.xcconfig"
if [[ ! -f "$ios_secrets" ]]; then
  cp "$ios_example" "$ios_secrets"
  echo "Created $ios_secrets from example"
else
  echo "$ios_secrets already exists (left unchanged)"
fi

echo ""
echo "Next — paste the SAME Project URL + anon public key into both files:"
echo "  1. Supabase Dashboard → Project Settings → API"
echo "  2. Edit .env:"
echo "       VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co"
echo "       VITE_SUPABASE_ANON_KEY=<anon public key>"
echo "  3. Edit $ios_secrets:"
echo "       SUPABASE_URL = <same Project URL>"
echo "       SUPABASE_ANON_KEY = <same anon key>"
echo "  4. Never put service_role in either client file"
echo ""
echo "Then validate:"
echo "  ./scripts/validate-env.sh"
echo ""
echo "Apply schema (after npx supabase login + link):"
echo "  ./scripts/supabase-push.sh"
echo ""
echo "Local Docker alternative (if Docker works):"
echo "  npx supabase start && npx supabase status"
echo "  # copy API URL + anon key into .env and Secrets.xcconfig"
echo "  npx supabase db reset"
