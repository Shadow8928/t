# iOS IPA artifacts

Local / CI builds copy outputs here:

- `System.ipa` — installable only when exported with valid Apple signing
- `System.xcarchive.zip` — archive fallback when certs are missing (`archive-only`)

Both are gitignored. Never commit a real IPA or certificates.

Build on macOS:

```bash
DEVELOPMENT_TEAM=YOUR10CHARID ./scripts/build-ios-ipa.sh ad-hoc
```

See `docs/IOS_BUILD.md`.
