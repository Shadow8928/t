# System — Project Status

**Updated:** 2026-12-23 2:30 AM (America/Chicago)  
**Branch:** `cursor/local-supabase-setup-0c50`  
**PRs:** [#2](https://github.com/Shadow8928/t/pull/2) polish, [#3](https://github.com/Shadow8928/t/pull/3) Linux `.deb`, [#5](https://github.com/Shadow8928/t/pull/5) logo flush + Supabase env, [#6](https://github.com/Shadow8928/t/pull/6) logo on charcoal

## Releases

| Track | Status |
|-------|--------|
| SYS-2 Linux PWA | **Installable** — production build + SW + manifest + official logo icons; docs in `docs/LINUX_INSTALL.md` |
| SYS-3 iOS package | **Sources complete** — Xcode project, AppIcon/LaunchLogo, Secrets.xcconfig, sync service; IPA needs macOS (`docs/IOS_BUILD.md`) |
| Shared Supabase | **Local stack ready** — `./scripts/start-local-supabase.sh` starts Docker Supabase, applies migrations/RLS/timer RPCs, writes gitignored `.env` + iOS Secrets. Hosted keys still needed for Vinay’s own devices |
| SYS-6 UI polish | **Merged** — PR #2 |
| SYS-7 Linux `.deb` | **Merged** — Tauri 2 packaging; docs `docs/LINUX_DEB.md` |
| Logo UI | **No white tile** — BrandMark shows official jester/stars on charcoal; original PNG unchanged |
| Package | **0.1.2** — dark-UI logo without white square + `.deb` rebuild |

## Logo

Official source preserved: `assets/branding/original-logo/system-logo.png`  
In-app BrandMark uses a display derivative of the official holes so the jester sits on charcoal with no white square. Packaging icons may still use a light opaque canvas for OS home-screen visibility.

## Linux `.deb` install

```bash
pnpm build:deb
# or ./scripts/build-deb.sh
sudo dpkg -i apps/desktop/src-tauri/target/release/bundle/deb/System_0.1.2_amd64.deb
```

Requires: Rust stable (≥1.92 for current Tauri), `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `patchelf`, etc. (see `docs/LINUX_DEB.md`).

Privacy: no analytics / telemetry / third-party trackers. Startup **Apps** grid is local-only modules.

## Offline vs Supabase

| | Offline / demo | With Supabase |
|--|----------------|---------------|
| Desktop | Dexie + queue; installable PWA / `.deb` | Auth, devices, push/pull, Realtime, timer RPCs |
| iOS | SwiftData local demo | Keychain auth + SyncService REST to same project |

Vite loads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from the repo-root `.env`.

## Local backend (this VM)

```bash
./scripts/start-local-supabase.sh
```

- API: `http://127.0.0.1:54321`
- Studio: `http://127.0.0.1:54323`
- Client files are gitignored; service_role is never written to Vite or iOS

## Values the user must paste for hosted / personal devices (do not invent)

From Supabase Dashboard → Project Settings → API:

1. **Project URL** → `VITE_SUPABASE_URL` in `.env` **and** `SUPABASE_URL` in `apps/ios/Config/Secrets.xcconfig`
2. **anon public** key → `VITE_SUPABASE_ANON_KEY` **and** `SUPABASE_ANON_KEY`
3. Never put **service_role** in clients

```bash
./scripts/setup-supabase-env.sh
# paste into .env
./scripts/sync-ios-secrets-from-env.sh
./scripts/validate-env.sh
npx supabase login && npx supabase link --project-ref YOUR_REF
./scripts/supabase-push.sh
```

A phone or another computer cannot use this VM’s `127.0.0.1` stack. Cross-device sync needs a hosted project (or a LAN-reachable self-host).

## Blockers

1. Hosted Project URL + anon public key still needed for Vinay’s Linux/iOS devices  
2. No user Supabase access token → cannot create/link a hosted project from this VM  
3. iOS binary / IPA requires macOS + Xcode  
