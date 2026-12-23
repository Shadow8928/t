# System

**Your day. Under control.**

Personal productivity operating system — offline-first desktop PWA + native iOS, backed by Supabase.

> GitHub host is currently [`Shadow8928/t`](https://github.com/Shadow8928/t). Renaming the repository to `system` is recommended.

## Monorepo

| Path | Purpose |
|------|---------|
| `apps/desktop` | Vite + React + TypeScript PWA (Dexie, Tailwind) |
| `apps/ios` | Native SwiftUI + SwiftData (build on macOS/Xcode) |
| `packages/domain` | Shared domain: recurrence, timer, validation |
| `packages/api-contracts` | DTO / RPC shapes |
| `packages/design-tokens` | Dark charcoal + green accent tokens |
| `supabase/` | Migrations, RLS, timer RPCs, Edge Functions |
| `docs/` | Architecture, sync, offline, deployment |

## Quick start

```bash
# Local Docker backend:
./scripts/start-local-supabase.sh
# Or hosted: ./scripts/setup-supabase-env.sh then paste Project URL + anon key
#   ./scripts/sync-ios-secrets-from-env.sh && ./scripts/validate-env.sh
pnpm install
pnpm --filter @system/domain test
pnpm dev
```

Without Supabase credentials, use **Continue offline (local demo)**.

### Linux install (PWA)

```bash
pnpm build && pnpm --filter @system/desktop preview
# Open http://127.0.0.1:4173 — install from Chromium (docs/LINUX_INSTALL.md)
```

### Linux install (`.deb` via Tauri)

```bash
pnpm build:deb
# Artifact: apps/desktop/src-tauri/target/release/bundle/deb/System_0.1.2_amd64.deb
sudo dpkg -i apps/desktop/src-tauri/target/release/bundle/deb/System_0.1.2_amd64.deb
# docs/LINUX_DEB.md — privacy-first; no analytics/telemetry
```

### iOS (macOS)

```bash
cp apps/ios/Config/Secrets.xcconfig.example apps/ios/Config/Secrets.xcconfig
# Same URL + anon key as .env
open apps/ios/System.xcodeproj
# docs/IOS_BUILD.md — no IPA on Linux
```

## Shared Supabase

Desktop and iOS must use the **same** Project URL + **anon** key. Never put `service_role` in clients. See `docs/DEPLOYMENT.md`.

```bash
./scripts/start-local-supabase.sh   # Docker: local Auth/Postgres/Realtime
./scripts/validate-env.sh           # after filling .env
./scripts/validate-sql.sh
npx supabase link && ./scripts/supabase-push.sh   # when CLI linked to hosted
```

## Tests

```bash
pnpm test
pnpm --filter @system/desktop test:e2e
pnpm build && ./scripts/verify-pwa.sh
```

## Branding

Official logo: `assets/branding/original-logo/system-logo.png` (preserved unchanged).  
Regenerate packaging sizes: `python3 scripts/generate-brand-icons.py`.

## Security

Never commit secrets. See `SECURITY.md` and `.env.example`.
