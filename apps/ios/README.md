# System — iOS

Native SwiftUI + SwiftData client. **Binary / IPA builds require macOS and Xcode** — Linux provides sources, export templates, and CI wiring only. See **`docs/IOS_BUILD.md`**.

## Open in Xcode (macOS)

```bash
cp Config/Secrets.xcconfig.example Config/Secrets.xcconfig
# Paste the SAME Supabase Project URL + anon key as desktop .env
open System.xcodeproj
```

1. Select the **System** scheme (bundle id placeholder: `app.system.ios`).
2. Signing & Capabilities → choose your Team (`CODE_SIGN_STYLE = Automatic`).
3. Run on Simulator or device.
4. Run **SystemTests** for unit tests.

## IPA (macOS only)

```bash
# From repo root — installable output: artifacts/ios/System.ipa
DEVELOPMENT_TEAM=YOUR10CHARID ./scripts/build-ios-ipa.sh ad-hoc
```

CI: `.github/workflows/ios-ipa.yml` (`workflow_dispatch`) when Apple signing secrets exist.

## Structure

```
System/                 App sources + Assets.xcassets (official logo)
SystemTests/            XCTest
Config/                 Debug/Release.xcconfig + Secrets.xcconfig.example
ExportOptions/          Development / Ad Hoc / App Store plists
System.xcodeproj/       Xcode project + shared System scheme
```

## Auth & sync

Supabase email/password; session tokens in Keychain (`KeychainStore`).
`SyncService` registers the device and syncs tasks against the shared project.
Notifications use `UserNotifications` only after Settings enable.
