# iOS build — System (macOS + Xcode required)

**No IPA is produced on Linux.** This repository contains complete SwiftUI + SwiftData sources, AppIcon/LaunchLogo from the official logo, XCTest targets, and signing placeholders.

## Bundle identifier

Default placeholder: `app.system.ios`

Change in Xcode → Target **System** → Signing & Capabilities, or in `apps/ios/Config/Debug.xcconfig` / `Release.xcconfig` via `PRODUCT_BUNDLE_IDENTIFIER`.

## Supabase (same project as the Linux PWA)

1. Copy `apps/ios/Config/Secrets.xcconfig.example` → `apps/ios/Config/Secrets.xcconfig` (gitignored).
2. Paste the **same** public URL and **anon** key used in the desktop `.env`:

```
SUPABASE_URL = https://YOUR_PROJECT.supabase.co
SUPABASE_ANON_KEY = eyJ...   // anon/public only — never service_role
```

3. `Debug.xcconfig` / `Release.xcconfig` `#include` the secrets file and pass values into `Info.plist`.

Without secrets, the app still runs in **local demo** mode (SwiftData only).

## Open & run (simulator)

```bash
open apps/ios/System.xcodeproj
```

1. Select scheme **System**.
2. Choose an iPhone simulator.
3. Signing: enable **Automatically manage signing** and pick your Team (Personal Team works for simulator/device for 7-day free certs).
4. Product → Run (`⌘R`).

## Device

1. Connect an iPhone; trust the computer.
2. Select the device as the run destination.
3. Ensure the bundle id is unique under your team.
4. On device: Settings → General → VPN & Device Management → trust your developer certificate if prompted.

## Tests

```bash
# On macOS with Xcode CLT:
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

## Archive / IPA (local Mac only)

Product → Archive → Distribute App. Not runnable in this Linux cloud agent environment.
