# Tauri native shell (Linux `.deb`)

System’s **primary** Linux delivery remains the PWA (`docs/LINUX_INSTALL.md`).  
Native packaging uses **Tauri 2** for an installable `.deb` (`docs/LINUX_DEB.md`).

## Layout

```
apps/desktop/
  src/           # React UI (includes Apps home grid)
  dist/          # vite build output (frontendDist)
  src-tauri/     # Rust shell + Debian bundle config
```

## Commands

```bash
# From repo root
pnpm build:deb
# or
./scripts/build-deb.sh
```

Artifact: `apps/desktop/src-tauri/target/release/bundle/deb/*.deb`

## Icons

Official source only: `assets/branding/original-logo/system-logo.png`

```bash
python3 scripts/generate-brand-icons.py
python3 scripts/ensure-tauri-icons.py
```

## Privacy

CSP in `src-tauri/tauri.conf.json` allows only `self` plus optional Supabase hosts.  
No analytics SDKs. Shell plugin / remote open are not enabled.
