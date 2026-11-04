-- Phase 1: personal records and explicit, same-owner relationships.
-- Review before applying. Intended for a new database, never a remote reset.

create function public.set_record_timestamps()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  -- Preserve identity/history fields even if a client sends replacements.
  new.id := old.id;
  new.created_at := old.created_at;
  new.updated_at := statement_timestamp();
  return new;
end;
$$;
revoke all on function public.set_record_timestamps() from public, anon, authenticated;

create table public.opportunities (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 200),
  category text not null default 'other'
    check (category in ('research', 'clinical', 'service', 'networking', 'project', 'other')),
  area_of_interest text,
  status text not null default 'idea'
    check (status in ('idea', 'contacted', 'waiting_for_response', 'application_needed',
      'meeting_scheduled', 'active', 'completed', 'declined', 'no_longer_pursuing')),
  deadline date,
  notes text,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, id)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null check (length(btrim(title)) between 1 and 200),
  description text,
  state text not null default 'to_do' check (state in ('to_do', 'waiting', 'done', 'canceled')),
  due_date date,
  completed_at timestamptz,
  archived_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint task_completion_consistent check ((state = 'done') = (completed_at is not null)),
  unique (owner_id, id)
);

create table public.contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 200),
  organization text,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (owner_id, id)
);

create table public.opportunity_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  opportunity_id uuid not null,
  task_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (opportunity_id, task_id),
  foreign key (owner_id, opportunity_id) references public.opportunities(owner_id, id) on delete cascade,
  foreign key (owner_id, task_id) references public.tasks(owner_id, id) on delete cascade
);
create index opportunity_tasks_left_idx on public.opportunity_tasks (owner_id, opportunity_id);
create index opportunity_tasks_right_idx on public.opportunity_tasks (owner_id, task_id);

create table public.opportunity_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  opportunity_id uuid not null,
  contact_id uuid not null,
  role text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (opportunity_id, contact_id),
  foreign key (owner_id, opportunity_id) references public.opportunities(owner_id, id) on delete cascade,
  foreign key (owner_id, contact_id) references public.contacts(owner_id, id) on delete cascade
);
create index opportunity_contacts_left_idx on public.opportunity_contacts (owner_id, opportunity_id);
create index opportunity_contacts_right_idx on public.opportunity_contacts (owner_id, contact_id);

create table public.task_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  task_id uuid not null,
  contact_id uuid not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (task_id, contact_id),
  foreign key (owner_id, task_id) references public.tasks(owner_id, id) on delete cascade,
  foreign key (owner_id, contact_id) references public.contacts(owner_id, id) on delete cascade
);
create index task_contacts_left_idx on public.task_contacts (owner_id, task_id);
create index task_contacts_right_idx on public.task_contacts (owner_id, contact_id);

-- No anonymous access; authenticated users receive only row-scoped CRUD.
alter table public.opportunities enable row level security;
revoke all on public.opportunities from public, anon, authenticated;
grant select, insert, update, delete on public.opportunities to authenticated;

create policy "Read own records" on public.opportunities
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Create own records" on public.opportunities
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Update own records" on public.opportunities
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Delete own records" on public.opportunities
  for delete to authenticated using ((select auth.uid()) = owner_id);

create trigger preserve_identity_and_update_timestamp
before update on public.opportunities
for each row execute function public.set_record_timestamps();

-- No anonymous access; authenticated users receive only row-scoped CRUD.
alter table public.tasks enable row level security;
revoke all on public.tasks from public, anon, authenticated;
grant select, insert, update, delete on public.tasks to authenticated;

create policy "Read own records" on public.tasks
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Create own records" on public.tasks
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Update own records" on public.tasks
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Delete own records" on public.tasks
  for delete to authenticated using ((select auth.uid()) = owner_id);

create trigger preserve_identity_and_update_timestamp
before update on public.tasks
for each row execute function public.set_record_timestamps();

-- No anonymous access; authenticated users receive only row-scoped CRUD.
alter table public.contacts enable row level security;
revoke all on public.contacts from public, anon, authenticated;
grant select, insert, update, delete on public.contacts to authenticated;

create policy "Read own records" on public.contacts
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Create own records" on public.contacts
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Update own records" on public.contacts
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Delete own records" on public.contacts
  for delete to authenticated using ((select auth.uid()) = owner_id);

create trigger preserve_identity_and_update_timestamp
before update on public.contacts
for each row execute function public.set_record_timestamps();

-- No anonymous access; authenticated users receive only row-scoped CRUD.
alter table public.opportunity_tasks enable row level security;
revoke all on public.opportunity_tasks from public, anon, authenticated;
grant select, insert, update, delete on public.opportunity_tasks to authenticated;

create policy "Read own records" on public.opportunity_tasks
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Create own records" on public.opportunity_tasks
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Update own records" on public.opportunity_tasks
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Delete own records" on public.opportunity_tasks
  for delete to authenticated using ((select auth.uid()) = owner_id);

create trigger preserve_identity_and_update_timestamp
before update on public.opportunity_tasks
for each row execute function public.set_record_timestamps();

-- No anonymous access; authenticated users receive only row-scoped CRUD.
alter table public.opportunity_contacts enable row level security;
revoke all on public.opportunity_contacts from public, anon, authenticated;
grant select, insert, update, delete on public.opportunity_contacts to authenticated;

create policy "Read own records" on public.opportunity_contacts
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Create own records" on public.opportunity_contacts
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Update own records" on public.opportunity_contacts
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Delete own records" on public.opportunity_contacts
  for delete to authenticated using ((select auth.uid()) = owner_id);

create trigger preserve_identity_and_update_timestamp
before update on public.opportunity_contacts
for each row execute function public.set_record_timestamps();

-- No anonymous access; authenticated users receive only row-scoped CRUD.
alter table public.task_contacts enable row level security;
revoke all on public.task_contacts from public, anon, authenticated;
grant select, insert, update, delete on public.task_contacts to authenticated;

create policy "Read own records" on public.task_contacts
  for select to authenticated using ((select auth.uid()) = owner_id);
create policy "Create own records" on public.task_contacts
  for insert to authenticated with check ((select auth.uid()) = owner_id);
create policy "Update own records" on public.task_contacts
  for update to authenticated using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);
create policy "Delete own records" on public.task_contacts
  for delete to authenticated using ((select auth.uid()) = owner_id);

create trigger preserve_identity_and_update_timestamp
before update on public.task_contacts
for each row execute function public.set_record_timestamps();
