-- LOCAL DEVELOPMENT ONLY. Fictional fixtures, not real accounts or production data.
-- No passwords or usable login credentials are created. Tests simulate JWT claims.
insert into auth.users (id, aud, role, email) values
  ('a0000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'alex@example.test'),
  ('b0000000-0000-4000-8000-000000000001', 'authenticated', 'authenticated', 'blair@example.test');

insert into public.opportunities (id, owner_id, name, category, status, deadline, notes) values ('10000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Cedar Neural Recovery Lab', 'research', 'application_needed', '2027-02-15', 'Fictional development example.');
insert into public.tasks (id, owner_id, title, due_date) values ('20000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Prepare fictional application materials', '2027-02-01');
insert into public.contacts (id, owner_id, name, organization, email) values ('30000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', 'Dr. Morgan Reed', 'Fictional organization', 'morgan@example.test');
insert into public.opportunity_tasks (id, owner_id, opportunity_id, task_id) values ('40000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001');
insert into public.opportunity_contacts (id, owner_id, opportunity_id, contact_id) values ('50000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001');
insert into public.task_contacts (id, owner_id, task_id, contact_id) values ('60000000-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000001', '30000000-0000-4000-8000-000000000001');

insert into public.opportunities (id, owner_id, name, category, status, deadline, notes) values ('10000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'Harbor Community Service', 'service', 'application_needed', '2027-02-15', 'Fictional development example.');
insert into public.tasks (id, owner_id, title, due_date) values ('20000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'Prepare fictional application materials', '2027-02-01');
insert into public.contacts (id, owner_id, name, organization, email) values ('30000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', 'Casey Brooks', 'Fictional organization', 'casey@example.test');
insert into public.opportunity_tasks (id, owner_id, opportunity_id, task_id) values ('40000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000002');
insert into public.opportunity_contacts (id, owner_id, opportunity_id, contact_id) values ('50000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', '10000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002');
insert into public.task_contacts (id, owner_id, task_id, contact_id) values ('60000000-0000-4000-8000-000000000002', 'b0000000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000002', '30000000-0000-4000-8000-000000000002');

-- Standalone task: demonstrates that tasks do not require an opportunity.
insert into public.tasks (id, owner_id, title) values ('20000000-0000-4000-8000-000000000003', 'a0000000-0000-4000-8000-000000000001', 'Review fictional scholarship options');
