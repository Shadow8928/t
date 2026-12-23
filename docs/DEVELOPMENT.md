# Development

## Prerequisites

- Node 20+, pnpm 10+
- Docker (for local Supabase)
- macOS + Xcode 15+ (iOS only)

## Setup

```bash
cp .env.example .env
pnpm install
pnpm --filter @system/domain test
pnpm dev
```

## Linux PWA

See `docs/LINUX_INSTALL.md` for installable Chromium PWA steps and production preview.

## iOS (macOS)

See `docs/IOS_BUILD.md`.

```bash
cp apps/ios/Config/Secrets.xcconfig.example apps/ios/Config/Secrets.xcconfig
open apps/ios/System.xcodeproj
# Signing: set Team; bundle id app.system.ios
# Run SystemTests target for XCTest
```

Linux agents implement Swift sources only; binary build is documented, not executed here.

## Shared Supabase

See `docs/DEPLOYMENT.md`. Desktop and iOS must use the same Project URL + anon key.

Local Docker stack:

```bash
./scripts/start-local-supabase.sh
pnpm dev
```

Vite reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the repo-root `.env`.

## Repo rename

GitHub host is currently `Shadow8928/t`. Renaming the repository to `system` is recommended.
