# System — Project Status

**Updated:** 2026-12-10 11:05 AM (America/Chicago)  
**Branch:** `cursor/logo-outline-supabase-env-0e24`  
**PR:** open via https://github.com/Shadow8928/t/compare/main...cursor/logo-outline-supabase-env-0e24 (ManagePullRequest hit GitHub 500 during create)  

## Releases

| Track | Status |
|-------|--------|
| SYS-2 Linux PWA | **Installable** — production build + SW + manifest + official logo icons; docs in `docs/LINUX_INSTALL.md` |
| SYS-3 iOS package | **Sources complete** — Xcode project, AppIcon/LaunchLogo, Secrets.xcconfig, sync service; IPA needs macOS (`docs/IOS_BUILD.md`) |
| Shared Supabase | **Scaffold ready** — `./scripts/setup-supabase-env.sh` + `validate-env` + `sync-ios-secrets-from-env`; hosted project keys must be pasted by user (no Docker / no token on this VM) |
| Logo UI | **Flush mark** — removed light chip/padding around BrandMark (desktop + iOS); PNG unchanged; dark UI uses invert/template |

## Logo

Official source preserved: `assets/branding/original-logo/system-logo.png`  
In-app BrandMark sits flush (no white/light outline chip). Packaging icons may still use a light opaque canvas for OS home-screen visibility.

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

Helper path:

```bash
./scripts/setup-supabase-env.sh
# paste into .env
./scripts/sync-ios-secrets-from-env.sh
./scripts/validate-env.sh
npx supabase login && npx supabase link --project-ref YOUR_REF
./scripts/supabase-push.sh
```

## Tests (this VM)

- Domain / desktop unit + Playwright smoke as available after install
- `./scripts/validate-sql.sh` passed
- `./scripts/validate-env.sh` correctly fails on placeholders until Vinay pastes keys

## Blockers

1. No Docker → cannot `supabase start` here  
2. No user Supabase access token → cannot create/link hosted project from this VM  
3. iOS binary / IPA requires macOS + Xcode  
