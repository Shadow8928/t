# System — iOS

Native SwiftUI + SwiftData client. **Binary builds require macOS and Xcode** — this Linux environment provides sources and XCTest targets only. See **`docs/IOS_BUILD.md`** for signing, simulator, and device steps.

## Open in Xcode (macOS)

```bash
# After desktop .env has the same project keys:
#   ../../scripts/sync-ios-secrets-from-env.sh
# Or copy and paste:
cp Config/Secrets.xcconfig.example Config/Secrets.xcconfig
# Paste the SAME Supabase Project URL + anon key as desktop .env
open System.xcodeproj
```

1. Select the **System** scheme (bundle id placeholder: `app.system.ios`).
2. Signing & Capabilities → choose your Team.
3. Run on Simulator or device.
4. Run **SystemTests** for unit tests.

## Structure

```
System/                 App sources + Assets.xcassets (official logo)
SystemTests/            XCTest
Config/                 Debug/Release.xcconfig + Secrets.xcconfig.example
System.xcodeproj/       Xcode project
```

## Auth & sync

Supabase email/password; session tokens in Keychain (`KeychainStore`).
`SyncService` registers the device and syncs tasks against the shared project.
Notifications use `UserNotifications` only after Settings enable.
