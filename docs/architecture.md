# Architecture

## Approved foundation

One Next.js application with React and TypeScript, plain CSS, Supabase-managed PostgreSQL/Auth/private Storage. Vercel is suggested hosting, not configured yet. Steps 2–3 add local SQL/access tests and supported Supabase SSR/browser clients with server-verified sign-in and a read-only opportunity connection. See `database-review.md` and `authentication.md` for validation and local setup.

The browser presents screens and forms. Next.js server code validates changes and coordinates integrations. PostgreSQL stores connected records; access rules enforce ownership. Future credentials and provider tokens remain server-side. No separate application services or generic entity database are used. The local Supabase stack supplies its managed Auth, database and Storage services.

## Database (implemented locally)

Every personal record has a stable ID, owner, and creation/update timestamps.

- Opportunities: name, category, area of interest, status, firm deadline, notes, archive timestamp.
- Tasks: independent title/description, state, optional due date, completion/archive timestamps. A task may exist without an opportunity.
- Contacts: name, optional organization/email, notes. Contacts are reusable across modules.
- Opportunity–task links: connect existing records.
- Opportunity–contact links: connect records with an optional role.
- Task–contact links: identify people related to an action.

Task states: To do, Waiting, Done, Canceled.

Opportunity statuses: Idea, Contacted, Waiting for response, Application needed, Meeting scheduled, Active, Completed, Declined, No longer pursuing. Declined means the organization declined; No longer pursuing means the user stopped.

The next action comes from unfinished tasks, not duplicate opportunity text. Opportunity deadlines and task due dates are distinct calendar dates. Meetings will use timestamps with explicit time-zone handling. Multiple unfinished tasks require an ordering rule when that screen is built.

Use explicit relational link tables with foreign keys. Future project–task or academic requirement–task links extend the same task system. Do not use an unchecked record-type/arbitrary-ID pair. Enforce same-owner links through database constraints and row-level security, not just interface filtering. Do not cascade-delete shared tasks or contacts when removing a link.

## Security and operations

Supabase Auth establishes identity; row-level security restricts personal rows to their owner. Private file access needs equivalent checks. Verify signed-out and cross-user denial before real data entry. Development/tests use a separate database with fictional records. Establish production backup/recovery and export before relying on the app.

Commit schema migrations and fictional seeds, never database exports or real documents. Keep local secrets outside Git, server credentials outside browser bundles, and sensitive content out of logs/tests/issues. Environment templates contain placeholders only.

The connected planning schema and concrete modules are documented in `modules.md`; private document/recovery rules in `files-and-recovery.md`. All 24 personal tables retain RLS. The shared form components are UI reuse, while relationships remain explicit relational foreign keys.

## Future integration boundaries

Use focused server-side modules for provider APIs. Email/calendar use limited OAuth scopes. Start calendar sync in one direction and preserve external IDs. Private files live in Storage with database metadata. Scheduled jobs deliver reminders independently of the browser. AI receives only necessary, user-approved data and offers reviewable suggestions. Provider choices and scheduling infrastructure can wait.

## Folder growth

`src/app` holds routes; add `src/features/opportunities`, `tasks`, and `contacts` as needed. Shared infrastructure belongs in `src/lib`; reusable interface pieces in `src/components/ui`. Add `supabase/migrations`, database tests, and end-to-end tests with the features they validate. Do not create empty placeholders.
