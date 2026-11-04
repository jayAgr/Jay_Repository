# Step 2 database design and validation

## State

The schema was reviewed and approved before application to a new disposable local database. Includes local Supabase configuration, one initial migration, fictional fixtures, and 145 pgTAP assertions. No hosted project is linked or modified. Supabase CLI is pinned to 3.0.0; local PostgreSQL is pinned to major version 17. Step 3 now connects the application through verified sessions; see `authentication.md`.

## Shared columns

All six tables have `id` (UUID primary key), `owner_id` (required Supabase Auth user), `created_at`, and `updated_at`. Ownership defaults to the signed-in user. All timestamps include a time zone. Updates preserve IDs and creation timestamps and automatically refresh `updated_at`. Personal records are private to one owner; shared access is not supported.

## Tables and columns

| Table | Additional columns |
| --- | --- |
| `opportunities` | Required `name`; `category` (research, clinical, service, networking, project, other); `area_of_interest`; `status`; calendar-date `deadline`; `notes`; `archived_at`. |
| `tasks` | Required `title`; `description`; `state` (to_do, waiting, done, canceled); calendar-date `due_date`; `completed_at`; `archived_at`. Completed tasks require a completion timestamp; other states must not have one. |
| `contacts` | Required `name`; optional `organization`, `email`, `notes`. Email is not unique: people can share an address. |
| `opportunity_tasks` | Required `opportunity_id`, `task_id`. |
| `opportunity_contacts` | Required `opportunity_id`, `contact_id`; optional relationship `role`. |
| `task_contacts` | Required `task_id`, `contact_id`. |

Opportunity statuses: idea, contacted, waiting_for_response, application_needed, meeting_scheduled, active, completed, declined, no_longer_pursuing. Names/titles must contain non-whitespace characters and be at most 200 characters. Categories/statuses are checked text values, not a customizable workflow engine.

## Relationships and deletion

Tasks and contacts stand alone. Links allow multiple people/tasks per opportunity and reuse across opportunities. Duplicate pairs are rejected. Link tables have indexes for both endpoints.

Each relationship uses a composite foreign key: `(owner_id, related_id)` must match the related record's owner and ID. This prevents cross-user links even if IDs are known, including attempts to update an existing link. No generic record-type/ID field is used.

Deleting a link does not delete either endpoint. Deleting an opportunity removes its links but preserves tasks and contacts. Deleting a task or contact removes its links. Archiving does not delete anything. Deleting an Auth user deletes that user's personal records; future account deletion must require a deliberate user action and recovery policy.

## Permissions

All six tables enable row-level security (RLS). Anonymous users receive no table privileges. Authenticated users receive SELECT/INSERT/UPDATE/DELETE privileges subject to four explicit policies per table:

- Read: current user must equal row owner.
- Create: new owner must equal current user.
- Update: current user must own both the original and resulting row; ownership transfer is forbidden.
- Delete: current user must own the row.

Same-owner foreign keys add relationship integrity beyond RLS. Empty identity claims reveal no personal rows. No SECURITY DEFINER application functions or public views are added. Supabase administrative/service roles can bypass RLS; those credentials must never reach the browser. Referential constraints can return different error types for malformed links; the app should show generic relationship errors rather than expose raw database details.

## Fictional seed data (local only)

| Owner | Opportunity | Contact | Linked task |
| --- | --- | --- | --- |
| Alex (`alex@example.test`) | Cedar Neural Recovery Lab; research; application needed; deadline February 15, 2027 | Dr. Morgan Reed, `morgan@example.test` | Prepare fictional application materials; due February 1, 2027 |
| Blair (`blair@example.test`) | Harbor Community Service; service; application needed; deadline February 15, 2027 | Casey Brooks, `casey@example.test` | Prepare fictional application materials; due February 1, 2027 |

Alex also has an unlinked task: Review fictional scholarship options. Each owner has one opportunity–task, opportunity–contact, and task–contact link. All names, organizations, and emails are fictional. The auth fixture rows contain no passwords and do not provide a usable sign-in method. Never deploy this seed to production.

## Database tests

The 145 assertions cover RLS activation, anonymous CRUD denial, owner CRUD, hidden foreign records, ownership spoofing/transfer, both cross-user link endpoints on create/update, duplicate links, standalone tasks, invalid values, completion consistency, timestamps, shared-record preservation, link cleanup, second-user visibility, and missing identity. Tests run as the actual `anon`/`authenticated` database roles with simulated JWT claims, not as an unrestricted administrator. Test mutations roll back.

These are database authorization tests, not browser, sign-in, API transport, or hosted-production tests. The SQL test suite currently expects the untouched local seed records.

## Decisions worth reviewing now

- Single-owner privacy rather than team sharing; collaboration later needs a deliberate membership/access design.
- Independent tasks and reusable contacts with explicit many-to-many links.
- Auth user deletion cascades to personal records; ordinary opportunity deletion preserves shared records.
- Date-only deadlines and due dates; future meetings need separate time-zone-aware timestamps.
- Completion timestamps are explicit and consistent with task state.
- PostgreSQL 17 locally; match the hosted major version before deployment.

Status labels, categories, indexes, optional fields, and dashboard ordering can evolve through later migrations. Scheduling, attachments, hosted auth settings, backups, and integrations remain future work.

## Review checkpoint

The initial local migration was explicitly approved before execution. Future destructive changes require another review. No remote migration, reset of real records, or production change is authorized by the local review.

## Validation result

Passed: 145 of 145 pgTAP assertions using `SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npm run db:test` against the documented database-only local startup. PostgreSQL reports healthy; migration `20261104000100` is recorded as applied; all six tables report RLS enabled. Post-test inspection confirms two fictional accounts and no non-test email domains remain. TypeScript, ESLint, TOML/lockfile/target checks, and Git whitespace checks also pass. No hosted project was linked or changed.

## Validation notes

- Initial full-stack startup could not pull from the default registry; `SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io` uses the supported Docker Hub source without disabling TLS/checksum verification.
- The first database test run executed 145 assertions and found three incorrect fixtures: both foreign endpoints already had links, causing uniqueness errors before foreign-key errors. Added separate unlinked fictional records inside the test transaction so those tests specifically verify foreign-key rejection. Security expectations and database constraints were not weakened.
- Corrected PostgreSQL mutation CTE placement during review before execution; those CTEs must be at the top level.
- Full-stack startup subsequently failed the authentication container's localhost health check through the outbound proxy. Local exclusions did not correct that tool's behavior. Step 2 now uses supported PostgreSQL-only startup (`supabase db start`); Step 3 resolves this with a loopback-only wget compatibility wrapper; see `authentication.md`.
- Seed-isolation assertions verify exactly two initial fictional users, reserved test emails, no password credentials, and only the expected initial opportunities. The stack is local and unlinked; tests roll back their extra fixtures and mutations. These checks do not establish readiness for real records or production.
