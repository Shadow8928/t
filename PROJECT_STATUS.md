# System — Project Status

**Updated:** 2026-12-07 2:30 PM (America/Chicago)  
**Branch:** `cursor/ios-ipa-packaging-1b4b`  
**PR:** https://github.com/Shadow8928/t/pull/4  
**Track:** SYS-8 Installable System iOS IPA

## Releases

| Track | Status |
|-------|--------|
| SYS-2 Linux PWA | **Installable** — production build + SW + manifest; `docs/LINUX_INSTALL.md` |
| SYS-3 / SYS-8 iOS package | **IPA pipeline ready** — ExportOptions, `scripts/build-ios-ipa.sh`, `ios-ipa.yml`, docs; **no IPA binary on Linux** |
| Shared Supabase | **Code/config ready** — same URL+anon for both clients; user must paste hosted credentials |

## iOS IPA (this phase)

- Templates: `apps/ios/ExportOptions/{Development,AdHoc,AppStore}.plist`
- Script: `./scripts/build-ios-ipa.sh` → `artifacts/ios/System.ipa` on macOS with signing
- CI: `.github/workflows/ios-ipa.yml` (`workflow_dispatch`, `macos-latest`)
- Docs: `docs/IOS_BUILD.md` (Mac build, Configurator / Xcode / TestFlight / AltStore limits)
- Bundle id placeholder remains `app.system.ios`
- Without Apple certs: `archive-only` → `artifacts/ios/System.xcarchive.zip` (not installable)

## Values the user must paste (do not invent)

### Supabase

1. **Project URL** → desktop `.env` + `apps/ios/Config/Secrets.xcconfig`
2. **anon public** key — never **service_role**

### Apple (for a real IPA)

| Secret / value | Where |
|----------------|--------|
| Team ID | `DEVELOPMENT_TEAM` / `APPLE_TEAM_ID` |
| Distribution or Development `.p12` | Local Keychain or `CERTIFICATES_P12` (base64) |
| Provisioning profile | Local or `PROVISIONING_PROFILE` (base64) |
| `.p12` password | `CERTIFICATES_P12_PASSWORD` |

## Exact Mac command for an installable IPA

```bash
DEVELOPMENT_TEAM=YOUR10CHARID ./scripts/build-ios-ipa.sh ad-hoc
# → artifacts/ios/System.ipa
```

## Blockers

1. This agent runs on **Linux** — cannot run Xcode or emit a signed IPA here  
2. No Apple certificates / Team ID on the agent  
3. User (or self-hosted Mac worker / Actions with secrets) must build the IPA on macOS  
