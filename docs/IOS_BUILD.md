# iOS build — System (macOS + Xcode required)

**No IPA is produced on Linux.** Cloud agents on Linux prepare sources, export templates, scripts, and CI only. A signed, installable `.ipa` requires macOS + Xcode (local Mac, self-hosted Mac Cursor worker, or GitHub Actions `macos-latest`) **and** Apple signing credentials.

## Bundle identifier

Default placeholder: `app.system.ios`

Change before App Store / Ad Hoc distribution:

- Xcode → Target **System** → Signing & Capabilities, **or**
- `apps/ios/Config/Debug.xcconfig` / `Release.xcconfig` → `PRODUCT_BUNDLE_IDENTIFIER`

Test target uses `app.system.ios.tests`.

## Signing requirements

| Need | Notes |
|------|--------|
| Apple Developer Program | Paid membership for Ad Hoc / App Store / TestFlight. Free Personal Team: simulator + short-lived device runs only (not durable IPA distribution). |
| Team ID | 10-character id from [developer.apple.com/account](https://developer.apple.com/account) → Membership. |
| Signing certificate | Apple Development and/or Distribution `.p12` exported from Keychain Access. |
| Provisioning profile | Development / Ad Hoc / App Store profile covering `app.system.ios` (or your real bundle id) and target devices (Ad Hoc). |
| Xcode automatic signing | Default in this project (`CODE_SIGN_STYLE = Automatic`). Set **Team** in Xcode or pass `DEVELOPMENT_TEAM=…` to the build script. |

**Never commit** certificates, profiles, or `Secrets.xcconfig`. Placeholders only live in-repo.

### ExportOptions templates

| File | Method |
|------|--------|
| `apps/ios/ExportOptions/Development.plist` | development |
| `apps/ios/ExportOptions/AdHoc.plist` | ad-hoc |
| `apps/ios/ExportOptions/AppStore.plist` | app-store-connect |

Replace `YOUR_TEAM_ID` in the plist (or set `DEVELOPMENT_TEAM` so `scripts/build-ios-ipa.sh` rewrites it).

## Supabase (same project as the Linux PWA)

1. Copy `apps/ios/Config/Secrets.xcconfig.example` → `apps/ios/Config/Secrets.xcconfig` (gitignored).
2. Paste the **same** public URL and **anon** key used in the desktop `.env`:

```
SUPABASE_URL = https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY = eyJ...   // anon/public only — never service_role
```

Without secrets, the app still runs in **local demo** mode (SwiftData only).

## Open & run (simulator)

```bash
open apps/ios/System.xcodeproj
```

1. Select scheme **System** (shared scheme under `xcshareddata`).
2. Choose an iPhone simulator.
3. Signing: enable **Automatically manage signing** and pick your Team.
4. Product → Run (`⌘R`).

## Device (direct from Xcode)

1. Connect an iPhone; trust the computer.
2. Select the device as the run destination.
3. Ensure the bundle id is unique under your team.
4. On device: Settings → General → VPN & Device Management → trust your developer certificate if prompted.

## Build an installable IPA on a Mac

Exact command (repo root, macOS):

```bash
# Ad Hoc IPA (typical sideload / Apple Configurator path)
DEVELOPMENT_TEAM=YOUR10CHARID ./scripts/build-ios-ipa.sh ad-hoc
```

Other methods:

```bash
DEVELOPMENT_TEAM=YOUR10CHARID ./scripts/build-ios-ipa.sh development
DEVELOPMENT_TEAM=YOUR10CHARID ./scripts/build-ios-ipa.sh app-store
```

**Output path:** `artifacts/ios/System.ipa`

Without certificates / team, max artifact is an archive zip (not installable):

```bash
ALLOW_UNSIGNED_ARCHIVE=1 ./scripts/build-ios-ipa.sh archive-only
# → artifacts/ios/System.xcarchive.zip
```

Manual Xcode path: Product → Archive → Distribute App → choose Development / Ad Hoc / App Store Connect.

### Self-hosted Mac Cursor worker

On a Mac with Xcode and signing identities installed:

```bash
# Start a Cursor self-hosted worker, then re-run the IPA task / script there
agent worker start
cd /path/to/t
DEVELOPMENT_TEAM=YOUR10CHARID ./scripts/build-ios-ipa.sh ad-hoc
```

## GitHub Actions (`macos-latest`)

Workflow: `.github/workflows/ios-ipa.yml` (`workflow_dispatch` only).

1. Repo → **Settings → Secrets and variables → Actions** → add:

| Secret | Contents |
|--------|----------|
| `APPLE_TEAM_ID` | Team ID (10 chars) |
| `CERTIFICATES_P12` | Base64 of your `.p12` (`base64 -i cert.p12 \| pbcopy` on Mac) |
| `CERTIFICATES_P12_PASSWORD` | Password used when exporting the `.p12` |
| `PROVISIONING_PROFILE` | Base64 of the `.mobileprovision` |

2. **Actions → iOS IPA → Run workflow** → pick `ad-hoc` / `development` / `app-store` / `archive-only`.
3. Download the **System-ipa** artifact when secrets are valid. If secrets are missing, the job uploads **System-xcarchive-zip** only and does **not** claim an IPA.

Do not invent secret values in issues, PRs, or agent chats.

## Install the IPA

| Path | When it works |
|------|----------------|
| **Xcode** | Window → Devices and Simulators → select device → **+** under Installed Apps → choose `System.ipa` (Development / Ad Hoc signed for that device). |
| **Apple Configurator** | Connect device → Add → Apps → select the IPA. Device UDID must be in the Ad Hoc profile (or Development profile). |
| **TestFlight** | Export with `app-store`, upload to App Store Connect, add testers. Requires App Store distribution cert + App Store Connect app record. |
| **AltStore / sideload tools** | Possible for Development-signed builds with refresh limits; not an official distribution path. Expect 7-day free-team expiry, entitlement gaps, and App Store guideline risk. Prefer TestFlight or Ad Hoc for real testing. |

Unsigned `.xcarchive` / zip **cannot** be installed on a device. Re-export with a valid identity.

## Tests

```bash
# On macOS with Xcode:
xcodebuild test \
  -project apps/ios/System.xcodeproj \
  -scheme System \
  -destination 'platform=iOS Simulator,name=iPhone 16'
```

Or Product → Test in Xcode (**SystemTests**).

## Capabilities expected

| Feature | Implementation |
|---------|----------------|
| Auth tokens | Keychain (`KeychainStore`) |
| Local store | SwiftData models |
| Notifications | `UserNotifications` after Settings enable |
| App icon / launch | `Assets.xcassets` from official logo |
| Sync | `SyncService` → same Supabase REST/Auth as desktop |

## What this Linux agent cannot do

- Run Xcode / `xcodebuild` for device archives
- Produce or attach a real `.ipa` binary
- Invent Apple Team IDs, certificates, or provisioning profiles

Pipeline pieces in-repo: export plists, `scripts/build-ios-ipa.sh`, `ios-ipa.yml`, shared scheme, signing placeholders.
