# Database

Migrations: `supabase/migrations/`.

## Tables (12+)

profiles, devices, tasks, task_occurrences, timer_sessions, routines, routine_steps, routine_executions, sync_ops, sync_cursors, notification_preferences, notification_outbox

## RLS

Every user-owned table has RLS scoped to `auth.uid()`.

## Timer RPCs

`start_timer`, `pause_timer`, `resume_timer`, `cancel_timer`, `complete_expired_timer` — exclusivity via unique partial index on `(user_id) where state in ('running','paused')`.

## Realtime

Migration `20261223100000_realtime_publication.sql` adds `tasks`, `timer_sessions`, and `routines` to `supabase_realtime` so clients can subscribe to `postgres_changes`. RLS still filters rows.

## Local workflow

```bash
./scripts/start-local-supabase.sh   # requires Docker
# or:
npx supabase start
npx supabase db reset
```

Without Docker, apply SQL manually or use a hosted project with credentials in `.env` (never commit secrets).
