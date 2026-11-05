-- Additive local roadmap tables. Existing records are preserved.
alter table public.tasks add column priority text not null default 'normal'
  check (priority in ('high','normal','low'));
alter table public.contacts add column contact_type text not null default 'other'
  check (contact_type in ('mentor','professor','clinician','coordinator','peer','other'));
alter table public.contacts add column last_contacted date;

create table public.experiences (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 200),
  kind text not null check (kind in ('research','clinical','service','personal_interest')),
  organization text,
  status text not null default 'planning' check (status in ('planning','active','completed')),
  start_date date,
  end_date date,
  notes text,
  opportunity_id uuid,
  contact_id uuid,
  archived_at timestamptz,
  unique (owner_id,id),
  check (end_date is null or start_date is null or end_date >= start_date),
  foreign key (owner_id, opportunity_id) references public.opportunities(owner_id, id) on delete set null (opportunity_id),
  foreign key (owner_id, contact_id) references public.contacts(owner_id, id) on delete set null (contact_id)
);

create table public.hour_entries (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  experience_id uuid not null,
  entry_date date not null,
  minutes integer not null check (minutes between 1 and 1440),
  notes text,
  unique (owner_id,id),
  foreign key (owner_id, experience_id) references public.experiences(owner_id,id) on delete restrict
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 200),
  kind text not null default 'project' check (kind in ('project','entrepreneurship')),
  status text not null default 'idea' check (status in ('idea','planning','active','paused','completed')),
  target_date date,
  contact_id uuid,
  notes text,
  archived_at timestamptz,
  unique (owner_id,id),
  foreign key (owner_id, contact_id) references public.contacts(owner_id, id) on delete set null (contact_id)
);

create table public.milestones (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 200),
  target_date date not null,
  state text not null default 'planned' check (state in ('planned','active','done')),
  project_id uuid,
  notes text,
  unique (owner_id,id),
  foreign key (owner_id, project_id) references public.projects(owner_id, id) on delete set null (project_id)
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 200),
  code text,
  term text not null,
  credits numeric(5,2) not null check (credits between 0 and 30),
  status text not null default 'planned' check (status in ('planned','in_progress','completed','withdrawn')),
  grade text,
  notes text,
  unique (owner_id,id)
);

create table public.degree_requirements (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 200),
  target_date date,
  credits_required numeric(6,2) check (credits_required between 0 and 300),
  status text not null default 'planned' check (status in ('planned','in_progress','completed')),
  notes text,
  unique (owner_id,id)
);

create table public.mcat_plans (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 200),
  target_date date,
  goal_score integer check (goal_score between 472 and 528),
  notes text,
  unique (owner_id,id)
);

create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 200),
  plan_id uuid not null,
  study_date date not null,
  minutes integer not null check (minutes between 1 and 1440),
  state text not null default 'planned' check (state in ('planned','completed','canceled')),
  notes text,
  unique (owner_id,id),
  foreign key (owner_id,plan_id) references public.mcat_plans(owner_id,id) on delete restrict
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  name text not null check (length(btrim(name)) between 1 and 200),
  school text not null,
  cycle text not null,
  status text not null default 'researching' check (status in ('researching','preparing','submitted','interview','accepted','rejected','withdrawn')),
  deadline date,
  contact_id uuid,
  notes text,
  archived_at timestamptz,
  unique (owner_id,id),
  foreign key (owner_id, contact_id) references public.contacts(owner_id, id) on delete set null (contact_id)
);

create table public.reminders (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  title text not null check (length(btrim(title)) between 1 and 200),
  task_id uuid,
  remind_on date not null,
  state text not null default 'pending' check (state in ('pending','dismissed')),
  notes text,
  unique (owner_id,id),
  foreign key (owner_id, task_id) references public.tasks(owner_id, id) on delete set null (task_id)
);

create table public.experience_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  experience_id uuid not null,
  task_id uuid not null,
  unique (owner_id,id),
  unique (experience_id,task_id),
  foreign key (owner_id,experience_id) references public.experiences(owner_id,id) on delete cascade,
  foreign key (owner_id,task_id) references public.tasks(owner_id,id) on delete cascade
);
create index on public.experience_tasks (owner_id,experience_id);
create index on public.experience_tasks (owner_id,task_id);

create table public.project_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  project_id uuid not null,
  task_id uuid not null,
  unique (owner_id,id),
  unique (project_id,task_id),
  foreign key (owner_id,project_id) references public.projects(owner_id,id) on delete cascade,
  foreign key (owner_id,task_id) references public.tasks(owner_id,id) on delete cascade
);
create index on public.project_tasks (owner_id,project_id);
create index on public.project_tasks (owner_id,task_id);

create table public.milestone_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  milestone_id uuid not null,
  task_id uuid not null,
  unique (owner_id,id),
  unique (milestone_id,task_id),
  foreign key (owner_id,milestone_id) references public.milestones(owner_id,id) on delete cascade,
  foreign key (owner_id,task_id) references public.tasks(owner_id,id) on delete cascade
);
create index on public.milestone_tasks (owner_id,milestone_id);
create index on public.milestone_tasks (owner_id,task_id);

create table public.requirement_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  requirement_id uuid not null,
  task_id uuid not null,
  unique (owner_id,id),
  unique (requirement_id,task_id),
  foreign key (owner_id,requirement_id) references public.degree_requirements(owner_id,id) on delete cascade,
  foreign key (owner_id,task_id) references public.tasks(owner_id,id) on delete cascade
);
create index on public.requirement_tasks (owner_id,requirement_id);
create index on public.requirement_tasks (owner_id,task_id);

create table public.application_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  application_id uuid not null,
  task_id uuid not null,
  unique (owner_id,id),
  unique (application_id,task_id),
  foreign key (owner_id,application_id) references public.applications(owner_id,id) on delete cascade,
  foreign key (owner_id,task_id) references public.tasks(owner_id,id) on delete cascade
);
create index on public.application_tasks (owner_id,application_id);
create index on public.application_tasks (owner_id,task_id);

create table public.study_plan_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  plan_id uuid not null,
  task_id uuid not null,
  unique (owner_id,id),
  unique (plan_id,task_id),
  foreign key (owner_id,plan_id) references public.mcat_plans(owner_id,id) on delete cascade,
  foreign key (owner_id,task_id) references public.tasks(owner_id,id) on delete cascade
);
create index on public.study_plan_tasks (owner_id,plan_id);
create index on public.study_plan_tasks (owner_id,task_id);

create table public.requirement_courses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  requirement_id uuid not null,
  course_id uuid not null,
  unique (owner_id,id),
  unique (requirement_id,course_id),
  foreign key (owner_id,requirement_id) references public.degree_requirements(owner_id,id) on delete cascade,
  foreign key (owner_id,course_id) references public.courses(owner_id,id) on delete cascade
);
create index on public.requirement_courses (owner_id,requirement_id);
create index on public.requirement_courses (owner_id,course_id);

create index on public.hour_entries (owner_id,experience_id);
create index on public.study_sessions (owner_id,plan_id);
create index on public.experiences (owner_id,contact_id);
create index on public.experiences (owner_id,opportunity_id);
create index on public.projects (owner_id,contact_id);
create index on public.applications (owner_id,contact_id);
create index on public.milestones (owner_id,project_id);
create index on public.reminders (owner_id,task_id);

-- Every named personal table gets the same four ownership policies and timestamp trigger.
-- The fixed list below is part of this migration, not user-provided SQL.
do $$
declare table_name text;
begin
  foreach table_name in array array['experiences','hour_entries','projects','milestones','courses','degree_requirements','mcat_plans','study_sessions','applications','reminders','experience_tasks','project_tasks','milestone_tasks','requirement_tasks','application_tasks','study_plan_tasks','requirement_courses'] loop
    execute format('alter table public.%I enable row level security', table_name);
    execute format('revoke all on public.%I from public, anon, authenticated', table_name);
    execute format('grant select, insert, update, delete on public.%I to authenticated', table_name);
    execute format('create policy "Read own records" on public.%I for select to authenticated using ((select auth.uid()) = owner_id)', table_name);
    execute format('create policy "Create own records" on public.%I for insert to authenticated with check ((select auth.uid()) = owner_id)', table_name);
    execute format('create policy "Update own records" on public.%I for update to authenticated using ((select auth.uid()) = owner_id) with check ((select auth.uid()) = owner_id)', table_name);
    execute format('create policy "Delete own records" on public.%I for delete to authenticated using ((select auth.uid()) = owner_id)', table_name);
    execute format('create trigger preserve_identity_and_update_timestamp before update on public.%I for each row execute function public.set_record_timestamps()', table_name);
  end loop;
end;
$$;
