-- Publish sync tables so Linux + iOS Realtime postgres_changes can fire.
-- RLS still applies; clients only receive rows they can SELECT.

do $$
declare
  t text;
begin
  foreach t in array array['tasks', 'timer_sessions', 'routines']
  loop
    if not exists (
      select 1
      from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = t
    ) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;
