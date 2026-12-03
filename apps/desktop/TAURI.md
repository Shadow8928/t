# Tauri-ready notes (optional)

System’s primary Linux delivery is the **PWA**. This file reserves the integration path for a future Tauri native shell without blocking the PWA release.

## Suggested layout

```
apps/desktop/
  src/           # existing React app
  dist/          # vite build output
  src-tauri/     # add later via `pnpm dlx @tauri-apps/cli init`
```

## Icons

Use resized derivatives of `assets/branding/original-logo/system-logo.png` only:

```bash
python3 scripts/generate-brand-icons.py
# then copy apps/desktop/public/icons/icon-512.png into src-tauri/icons when scaffolding
```

## Config

Tauri should load the same `VITE_SUPABASE_*` values; do not embed the service-role key.
