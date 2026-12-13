-- Site-wide event publishing (Jupiter pulsar teaser)
create table if not exists public.site_events (
  event_key text primary key,
  is_active boolean not null default false,
  title text not null default 'A SIGNAL FROM JUPITER',
  subtitle text not null default 'Something is waking in the darkness.',
  message text not null default 'An unknown pulsar has been detected beyond Jupiter. Stay tuned.',
  button_label text not null default 'Continue exploring',
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now(),
  constraint site_events_event_key_check check (event_key ~ '^[a-z0-9_-]{2,64}$'),
  constraint site_events_text_lengths check (
    char_length(title) between 1 and 90 and
    char_length(subtitle) between 1 and 180 and
    char_length(message) between 1 and 500 and
    char_length(button_label) between 1 and 40
  )
);
alter table public.site_events enable row level security;
revoke all on public.site_events from anon, authenticated;
grant select on public.site_events to anon, authenticated;
grant insert, update on public.site_events to authenticated;
drop policy if exists "Anyone can read active site events" on public.site_events;
create policy "Anyone can read active site events" on public.site_events for select to anon, authenticated
using (is_active = true or (select auth.uid()) = 'e48c6245-9844-4f4c-83ee-eadc08ba19f1'::uuid);
drop policy if exists "Jacob can create site events" on public.site_events;
create policy "Jacob can create site events" on public.site_events for insert to authenticated
with check ((select auth.uid()) = 'e48c6245-9844-4f4c-83ee-eadc08ba19f1'::uuid and updated_by = (select auth.uid()));
drop policy if exists "Jacob can update site events" on public.site_events;
create policy "Jacob can update site events" on public.site_events for update to authenticated
using ((select auth.uid()) = 'e48c6245-9844-4f4c-83ee-eadc08ba19f1'::uuid)
with check ((select auth.uid()) = 'e48c6245-9844-4f4c-83ee-eadc08ba19f1'::uuid and updated_by = (select auth.uid()));
insert into public.site_events (event_key,is_active,title,subtitle,message,button_label)
values ('jupiter-pulsar',false,'A SIGNAL FROM JUPITER','Something is waking in the darkness.','An unknown pulsar has been detected beyond Jupiter. Stay tuned.','Continue exploring')
on conflict (event_key) do nothing;
