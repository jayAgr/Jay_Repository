-- Private documents: bucket access and metadata both enforce ownership.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('personal-documents','personal-documents',false,10485760,
  array['application/pdf','text/plain','image/png','image/jpeg','application/vnd.openxmlformats-officedocument.wordprocessingml.document']);

create table public.attachments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (length(btrim(name)) between 1 and 200),
  object_path text not null unique check (split_part(object_path,'/',1) = owner_id::text),
  mime_type text not null,
  size_bytes integer not null check (size_bytes between 1 and 10485760),
  opportunity_id uuid,
  experience_id uuid,
  project_id uuid,
  task_id uuid,
  application_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (num_nonnulls(opportunity_id,experience_id,project_id,task_id,application_id) <= 1),
  foreign key(owner_id,opportunity_id) references public.opportunities(owner_id,id) on delete set null (opportunity_id),
  foreign key(owner_id,experience_id) references public.experiences(owner_id,id) on delete set null (experience_id),
  foreign key(owner_id,project_id) references public.projects(owner_id,id) on delete set null (project_id),
  foreign key(owner_id,task_id) references public.tasks(owner_id,id) on delete set null (task_id),
  foreign key(owner_id,application_id) references public.applications(owner_id,id) on delete set null (application_id)
);
alter table public.attachments enable row level security;
revoke all on public.attachments from public,anon,authenticated;
grant select,insert,update,delete on public.attachments to authenticated;
create policy "Read own metadata" on public.attachments for select to authenticated using ((select auth.uid())=owner_id);
create policy "Create own metadata" on public.attachments for insert to authenticated with check ((select auth.uid())=owner_id);
create policy "Update own metadata" on public.attachments for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id);
create policy "Delete own metadata" on public.attachments for delete to authenticated using ((select auth.uid())=owner_id);
create trigger preserve_identity_and_update_timestamp before update on public.attachments for each row execute function public.set_record_timestamps();
create index on public.attachments(owner_id);

create policy "Read own documents" on storage.objects for select to authenticated
using (bucket_id='personal-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Upload own documents" on storage.objects for insert to authenticated
with check (bucket_id='personal-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Update own documents" on storage.objects for update to authenticated
using (bucket_id='personal-documents' and (storage.foldername(name))[1]=(select auth.uid())::text)
with check (bucket_id='personal-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy "Delete own documents" on storage.objects for delete to authenticated
using (bucket_id='personal-documents' and (storage.foldername(name))[1]=(select auth.uid())::text);

alter table public.opportunities add column source_url text
check (source_url is null or source_url ~ '^https?://');

-- Atomic record restore into an EMPTY account. Invoker permissions retain RLS.
-- Only the named application tables can be imported; never auth/storage/provider data.
create function public.restore_records(payload jsonb) returns integer
language plpgsql security invoker set search_path=''
as $$
declare
  table_name text;
  allowed text[] := array['opportunities','tasks','contacts','opportunity_tasks','opportunity_contacts','task_contacts','experiences','hour_entries','projects','milestones','courses','degree_requirements','mcat_plans','study_sessions','applications','reminders','experience_tasks','project_tasks','milestone_tasks','requirement_tasks','application_tasks','study_plan_tasks','requirement_courses'];
  rows jsonb;
  normalized jsonb;
  has_rows boolean;
  inserted integer;
  total integer := 0;
  user_id uuid := auth.uid();
begin
  if user_id is null then raise exception 'Authentication required' using errcode='42501'; end if;
  if octet_length(payload::text)>10485760 or payload->>'format' is distinct from 'fieldnotes' or payload->>'version' is distinct from '2'
     or jsonb_typeof(payload->'tables') is distinct from 'object' then
    raise exception 'Unsupported backup format' using errcode='22023';
  end if;
  if exists (select 1 from jsonb_object_keys(payload->'tables') as names(name) where not (name=any(allowed))) then
    raise exception 'Unsupported table' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(user_id::text,0));
  foreach table_name in array allowed loop
    execute format('select exists(select 1 from public.%I)',table_name) into has_rows;
    if has_rows then raise exception 'Restore requires an empty workspace' using errcode='22023'; end if;
  end loop;
  if exists(select 1 from public.attachments) then raise exception 'Restore requires an empty workspace' using errcode='22023'; end if;
  foreach table_name in array allowed loop
    rows := coalesce(payload->'tables'->table_name,'[]'::jsonb);
    if jsonb_typeof(rows) is distinct from 'array' then raise exception 'Expected rows array' using errcode='22023'; end if;
    select coalesce(jsonb_agg(jsonb_set(row,'{owner_id}',to_jsonb(user_id))), '[]'::jsonb)
      into normalized from jsonb_array_elements(rows) as entries(row);
    execute format('insert into public.%I select * from jsonb_populate_recordset(null::public.%I,$1)',table_name,table_name) using normalized;
    get diagnostics inserted = row_count;
    total := total+inserted;
  end loop;
  return total;
end;
$$;
revoke all on function public.restore_records(jsonb) from public,anon;
grant execute on function public.restore_records(jsonb) to authenticated;
notify pgrst,'reload schema';
