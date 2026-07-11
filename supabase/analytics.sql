create table if not exists analytics_events (
  id uuid default gen_random_uuid() primary key,
  event_name text not null,
  page text,
  visitor_id text,
  session_id text,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

alter table analytics_events enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert on table public.analytics_events to anon, authenticated;

drop policy if exists "Allow public inserts for analytics events" on analytics_events;
drop policy if exists "Allow public reads for analytics events" on analytics_events;

create policy "Allow public inserts for analytics events"
  on analytics_events
  for insert
  to public
  with check (true);

create policy "Allow public reads for analytics events"
  on analytics_events
  for select
  to public
  using (true);

create index if not exists analytics_events_created_at_idx
  on analytics_events (created_at desc);
