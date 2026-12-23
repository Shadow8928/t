# System — Project Status

**Updated:** 2026-12-02 11:00 PM (America/Chicago)  
**Branch:** `cursor/ui-visual-polish-ec0b`  
**PR:** https://github.com/Shadow8928/t/pull/2

## Releases

| Track | Status |
|-------|--------|
| SYS-2 Linux PWA | **Installable** — production build + SW + manifest + official logo icons; docs in `docs/LINUX_INSTALL.md` |
| SYS-3 iOS package | **Sources complete** — Xcode project, AppIcon/LaunchLogo, Secrets.xcconfig, sync service; IPA needs macOS (`docs/IOS_BUILD.md`) |
| Shared Supabase | **Code/config ready** — same URL+anon for both clients; hosted project must be created by user (no Docker / no token on this VM) |
| SYS-6 UI polish | **In progress** — desktop visual pass + light iOS theme/spacing; screenshots in store `media/ui-polish/` |

## Logo

Official source preserved: `assets/branding/original-logo/system-logo.png`

## Offline vs Supabase

| | Offline / demo | With hosted Supabase |
|--|----------------|----------------------|
| Desktop | Dexie + queue; installable PWA | Auth, devices, push/pull, Realtime, timer RPCs |
| iOS | SwiftData local demo | Keychain auth + SyncService REST to same project |

## Values the user must paste (do not invent)

From Supabase Dashboard → Project Settings → API:

1. **Project URL** → `VITE_SUPABASE_URL` in `.env` **and** `SUPABASE_URL` in `apps/ios/Config/Secrets.xcconfig`
2. **anon public** key → `VITE_SUPABASE_ANON_KEY` **and** `SUPABASE_ANON_KEY`
3. Never put **service_role** in clients

Then: `npx supabase link` + `./scripts/supabase-push.sh` (or run SQL migrations in the dashboard).

## Tests (this VM)

- Domain Vitest 20 passed  
- Desktop Vitest 1 + Playwright smoke 1 passed  
- `pnpm build` + `./scripts/verify-pwa.sh` passed  
- UI polish screenshots: store `media/ui-polish/{auth,dashboard,tasks,settings}.png`

## Blockers

1. No Docker → cannot `supabase start` here  
2. No user Supabase access token → cannot create/link hosted project from this VM  
3. iOS binary / IPA requires macOS + Xcode  
