-- Metadata/storage permissions and atomic restore. No real files or users persist.
begin;
create extension if not exists pgtap with schema extensions;
set local search_path=public,extensions;
select plan(29);

insert into auth.users(id,aud,role,email) values ('c0000000-0000-4000-8000-000000000001','authenticated','authenticated','restore@example.test');
insert into public.attachments(id,owner_id,name,object_path,mime_type,size_bytes) values
('e0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001','Fictional A.txt','a0000000-0000-4000-8000-000000000001/a.txt','text/plain',10),
('e0000000-0000-4000-8000-000000000002','b0000000-0000-4000-8000-000000000001','Fictional B.txt','b0000000-0000-4000-8000-000000000001/b.txt','text/plain',10);
insert into storage.objects(bucket_id,name) values
('personal-documents','a0000000-0000-4000-8000-000000000001/a.txt'),
('personal-documents','b0000000-0000-4000-8000-000000000001/b.txt');
select set_config('test.good_payload',jsonb_build_object('format','fieldnotes','version',2,'tables',jsonb_build_object('contacts',jsonb_build_array((select to_jsonb(c)||'{"id":"e0000000-0000-4000-8000-000000000020"}'::jsonb from public.contacts c where c.id='30000000-0000-4000-8000-000000000001'))))::text,true);
select set_config('test.bad_payload',jsonb_build_object('format','fieldnotes','version',2,'tables',jsonb_build_object(
'opportunities',jsonb_build_array((select to_jsonb(o)||'{"id":"e0000000-0000-4000-8000-000000000021"}'::jsonb from public.opportunities o where o.id='10000000-0000-4000-8000-000000000001')),
 'tasks',jsonb_build_array((select to_jsonb(t)||'{"id":"e0000000-0000-4000-8000-000000000022","state":"invalid"}'::jsonb from public.tasks t where t.id='20000000-0000-4000-8000-000000000001'))))::text,true);
select is((select public from storage.buckets where id='personal-documents'),false,'document bucket is private');
set local role anon;
select throws_ok('select * from public.attachments','42501',null,'anonymous metadata access denied');
select throws_ok($sql$select public.restore_records('{"format":"fieldnotes","version":2,"tables":{}}')$sql$,'42501',null,'anonymous restore denied');
select is((select count(*) from storage.objects where bucket_id='personal-documents')::bigint,0::bigint,'anonymous cannot read document objects');
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"a0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
select is((select count(*) from public.attachments)::bigint,1::bigint,'only owned metadata visible');
select is((select count(*) from storage.objects where bucket_id='personal-documents')::bigint,1::bigint,'only owned objects visible');
select throws_ok($sql$insert into storage.objects(bucket_id,name) values ('personal-documents','b0000000-0000-4000-8000-000000000001/forbidden.txt')$sql$,'42501',null,'cannot upload under foreign prefix');
select lives_ok($sql$insert into storage.objects(bucket_id,name) values ('personal-documents','a0000000-0000-4000-8000-000000000001/new.txt')$sql$,'can upload under own prefix');
select throws_ok($sql$update storage.objects set name='b0000000-0000-4000-8000-000000000001/moved.txt' where name='a0000000-0000-4000-8000-000000000001/new.txt'$sql$,'42501',null,'cannot move object into foreign prefix');
select throws_ok($sql$delete from storage.objects where name='b0000000-0000-4000-8000-000000000001/b.txt'$sql$,'42501',null,'vendor blocks direct SQL object deletion; API tested separately');
select throws_ok($sql$delete from storage.objects where name='a0000000-0000-4000-8000-000000000001/new.txt'$sql$,'42501',null,'own files must also be removed through Storage API');
select throws_ok($sql$update public.attachments set owner_id='b0000000-0000-4000-8000-000000000001' where id='e0000000-0000-4000-8000-000000000001'$sql$,'42501',null,'cannot transfer metadata ownership');
with changed as (update public.attachments set name='Forbidden' where id='e0000000-0000-4000-8000-000000000002' returning id) select is((select count(*) from changed)::bigint,0::bigint,'cannot update foreign metadata');
with removed as (delete from public.attachments where id='e0000000-0000-4000-8000-000000000002' returning id) select is((select count(*) from removed)::bigint,0::bigint,'cannot delete foreign metadata');
select throws_ok($sql$insert into public.attachments(name,object_path,mime_type,size_bytes) values ('Forbidden','b0000000-0000-4000-8000-000000000001/foreign.txt','text/plain',1)$sql$,'23514',null,'cannot reference foreign storage path');
select throws_ok($sql$update public.attachments set opportunity_id='10000000-0000-4000-8000-000000000002' where id='e0000000-0000-4000-8000-000000000001'$sql$,'23503',null,'cannot attach to foreign opportunity');
select throws_ok($sql$select public.restore_records('{"format":"fieldnotes","version":2,"tables":{}}')$sql$,'22023',null,'restore refuses nonempty workspace');
select throws_ok($sql$select public.restore_records('{"tables":{}}')$sql$,'22023',null,'restore requires format/version');
select throws_ok($sql$select public.restore_records('{"format":"fieldnotes","version":2,"tables":{"auth.users":[]}}')$sql$,'22023',null,'restore rejects unapproved tables');
reset role;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"c0000000-0000-4000-8000-000000000001","role":"authenticated"}',true);
select throws_ok($sql$select public.restore_records(current_setting('test.bad_payload')::jsonb)$sql$,'23514',null,'invalid child aborts complete restore');
select is((select count(*) from public.opportunities)::bigint,0::bigint,'failed restore leaves no partial parent');
select is(public.restore_records(current_setting('test.good_payload')::jsonb),1,'valid empty-workspace restore succeeds');
select is((select count(*) from public.contacts where owner_id=auth.uid())::bigint,1::bigint,'restored owner is current user');
select is((select count(*) from public.contacts)::bigint,1::bigint,'restore does not expose source user records');
select throws_ok($sql$select public.restore_records(current_setting('test.good_payload')::jsonb)$sql$,'22023',null,'second restore cannot overwrite');
reset role;
select is((select count(*) from public.contacts where owner_id='a0000000-0000-4000-8000-000000000001')::bigint,1::bigint,'source records unchanged');
select is((select count(*) from public.contacts where owner_id='b0000000-0000-4000-8000-000000000001')::bigint,1::bigint,'other user records unchanged');
select ok((select relrowsecurity from pg_class where oid='public.attachments'::regclass),'metadata RLS enabled');
select ok(not has_function_privilege('anon','public.restore_records(jsonb)','EXECUTE'),'anonymous restore execute privilege absent');
select * from finish();
rollback;
