# Deployment

## Shared Supabase backend (required for cross-device sync)

Linux PWA and iOS use **one** Supabase project: Auth + Postgres (RLS) + Realtime + Edge Functions.

### Create a free project

1. Sign in at [https://supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
2. Region near you; save the database password somewhere safe (not in git).
3. **Project Settings → API** — copy:
   - **Project URL** → `VITE_SUPABASE_URL` / iOS `SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY` / iOS `SUPABASE_ANON_KEY`
4. Do **not** put the **service_role** key in any client app. Use it only for Edge Functions / CI secrets.

### Apply migrations

From this repo (with [Supabase CLI](https://supabase.com/docs/guides/cli) logged in):

```bash
npx supabase login
npx supabase link --project-ref YOUR_PROJECT_REF
npx supabase db push
npx supabase functions deploy complete-expired-timers
npx supabase functions deploy drain-notifications
npx supabase functions deploy generate-occurrences
```

Or in the dashboard: **SQL Editor** → paste and run files in order under `supabase/migrations/`.

Validate SQL is present without a live DB:

```bash
./scripts/validate-sql.sh
./scripts/validate-env.sh   # fails clearly if .env keys are placeholders
```

### Auth redirect URLs

**Authentication → URL configuration**

- Site URL: your PWA origin (e.g. `https://system.example.com` or `http://127.0.0.1:4173` for local preview)
- Redirect URLs: same origin + `/settings` if using password recovery

### Wire the Linux desktop PWA + iOS secrets

```bash
./scripts/setup-supabase-env.sh
# Edit .env with Project URL + anon public key (Dashboard → Project Settings → API)
./scripts/sync-ios-secrets-from-env.sh   # mirrors the same keys into Secrets.xcconfig
./scripts/validate-env.sh
pnpm install
pnpm build
pnpm --filter @system/desktop preview   # http://127.0.0.1:4173
```

Install as an app: see `docs/LINUX_INSTALL.md`.

### Wire iOS (same keys)

If you already ran `sync-ios-secrets-from-env.sh`, `Secrets.xcconfig` is ready. Otherwise:

```bash
cp apps/ios/Config/Secrets.xcconfig.example apps/ios/Config/Secrets.xcconfig
# Paste the SAME URL + anon key as .env
open apps/ios/System.xcodeproj
```

Details: `docs/IOS_BUILD.md`.

### What works offline vs with Supabase

| Mode | Desktop | iOS |
|------|---------|-----|
| No keys / local demo | Dexie offline; queue kept; no cloud sync | SwiftData local demo |
| Keys configured + signed in | Auth, device row, push/pull, Realtime, timer RPCs | Keychain session, device register, REST sync |
| Offline after login | Queue ops; flush on reconnect | PendingSyncOp until flush |

### Free-tier limits

- Inactive projects may pause — wake from the dashboard.
- Cron/schedulers are limited; Edge Functions for timer expiry / notifications should be scheduled sparingly (see `docs/NOTIFICATIONS.md`). Clients also complete expired timers locally when open.

### Local Supabase (Docker)

If Docker is available:

```bash
./scripts/start-local-supabase.sh
# starts the stack, applies migrations, writes gitignored .env + iOS Secrets.xcconfig
```

Manual equivalent:

```bash
npx supabase start
npx supabase db reset
npx supabase status   # copy API URL + anon key into .env and iOS Secrets.xcconfig
```

Local API is typically `http://127.0.0.1:54321`. Desktop Vite loads the repo-root `.env`.

If Docker is unavailable, create a hosted project and paste **Project URL** + **anon public** key (never invent keys, never use `service_role` in clients).

---

## Desktop PWA hosting

```bash
pnpm install
pnpm build
# Serve apps/desktop/dist behind HTTPS
```

Set `VITE_SUPABASE_*` at **build** time.

## iOS

Requires macOS + Xcode. See `docs/IOS_BUILD.md`. Linux CI cannot produce an `.ipa`.
