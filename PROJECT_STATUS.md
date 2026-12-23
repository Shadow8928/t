# System — Project Status

**Updated:** 2026-12-03 10:07 AM (America/Chicago)  
**Branch:** `cursor/linux-deb-packaging-ec0b`  
**PR:** https://github.com/Shadow8928/t/pull/3

## Releases

| Track | Status |
|-------|--------|
| SYS-2 Linux PWA | **Installable** — production build + SW + manifest + official logo icons; docs in `docs/LINUX_INSTALL.md` |
| SYS-3 iOS package | **Sources complete** — Xcode project, AppIcon/LaunchLogo, Secrets.xcconfig, sync service; IPA needs macOS (`docs/IOS_BUILD.md`) |
| Shared Supabase | **Code/config ready** — same URL+anon for both clients; hosted project must be created by user |
| SYS-6 UI polish | **Done on branch** — see PR #2 / polish screenshots in store `media/ui-polish/` |
| SYS-7 Linux `.deb` | **Built on this VM** — Tauri 2 → `apps/desktop/src-tauri/target/release/bundle/deb/System_0.1.0_amd64.deb`; docs `docs/LINUX_DEB.md` |

## Logo

Official source preserved: `assets/branding/original-logo/system-logo.png`

## Linux `.deb` install

```bash
pnpm build:deb
# or ./scripts/build-deb.sh
sudo dpkg -i apps/desktop/src-tauri/target/release/bundle/deb/System_0.1.0_amd64.deb
```

Requires: Rust stable (≥1.92 for current Tauri), `libwebkit2gtk-4.1-dev`, `libgtk-3-dev`, `patchelf`, etc. (see `docs/LINUX_DEB.md`).

Privacy: no analytics / telemetry / third-party trackers. Startup **Apps** grid is local-only modules.

## Tests (this VM)

- Domain Vitest 20 passed  
- Desktop Vitest 2 + Playwright smoke 1 passed  
- `pnpm build` + Tauri `tauri:deb` produced `System_0.1.0_amd64.deb` (~2.0 MiB)  
- Screenshots: store `media/linux-deb/`

## Blockers

1. No Docker → cannot `supabase start` here  
2. No user Supabase access token → cannot create/link hosted project from this VM  
3. iOS binary / IPA requires macOS + Xcode  
