# Linux `.deb` install — System (Tauri)

System on Ubuntu/Debian can be installed as a native desktop app via a **Debian package** built with [Tauri 2](https://v2.tauri.app/). The PWA path remains supported (see `docs/LINUX_INSTALL.md`).

## Privacy

- **No analytics, no telemetry, no third-party tracking** in the packaged app.
- Local-first modules (Notes, Files, Terminal, Calculator, Browser bookmarks) stay on-device.
- Optional sync uses only the Supabase Project URL + **anon** key you configure — never a service-role key.

## Build the `.deb` (developer / CI)

```bash
git clone https://github.com/Shadow8928/t.git
cd t
cp .env.example .env   # optional Supabase URL + anon
pnpm install

# System packages (Ubuntu 24.04 / Debian 12+)
sudo apt-get install -y \
  libwebkit2gtk-4.1-dev libayatana-appindicator3-dev \
  librsvg2-dev patchelf libgtk-3-dev build-essential

# Rust (if needed): https://rustup.rs
pnpm build:deb
# equivalent: pnpm -r --filter=./packages/* build && pnpm --filter @system/desktop tauri:deb
```

### Artifact location

After a successful build:

```text
apps/desktop/src-tauri/target/release/bundle/deb/System_0.1.0_amd64.deb
```

(Exact filename may include architecture; look under `apps/desktop/src-tauri/target/release/bundle/deb/`.)

Helper:

```bash
./scripts/build-deb.sh
```

## Install

```bash
sudo dpkg -i apps/desktop/src-tauri/target/release/bundle/deb/System_0.1.0_amd64.deb
# If dependencies are missing:
sudo apt-get install -f
```

Launch **System** from your app menu, or:

```bash
system
```

(Binary name follows the Tauri product name / package identifier.)

## Uninstall

```bash
sudo apt-get remove system
# or: sudo dpkg -r system
```

## Icons

Official mark only: `assets/branding/original-logo/system-logo.png`. Packaging icons under `apps/desktop/src-tauri/icons/` are resized derivatives (same as PWA icons).

## Architecture notes

| Piece | Path |
|-------|------|
| React / Vite UI | `apps/desktop/` |
| Tauri shell | `apps/desktop/src-tauri/` |
| Startup apps grid | `apps/desktop/src/pages/AppsHomePage.tsx` |
| Bundle config | `apps/desktop/src-tauri/tauri.conf.json` → `bundle.targets: ["deb"]` |
