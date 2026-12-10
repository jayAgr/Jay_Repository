# Daily Command Center milestone

Approved scope: improve daily task execution, navigation, quick entry points and visibility of upcoming dates while preserving the existing database and routes.

## Behavior

- Overdue, Today and Unscheduled contain current `to_do` tasks. Waiting is separate and uses task dates as follow-up dates. Closed and archived tasks are excluded.
- Each group shows up to six tasks ordered by due date, title and ID, with an exact count and a filtered Tasks link. High-priority tasks are labeled; priority does not override chronological ordering.
- Completion and rescheduling update the existing task. Completion writes `state` and `completed_at` together; rescheduling changes only `due_date`, including clearing it. Other fields and relationships are preserved.
- Mutations authenticate the user and run under existing RLS. The submitted `updated_at` must still match. Stale, closed, archived or inaccessible records return an error rather than silently overwriting another change.
- Upcoming merges bounded, date-ordered queries for future tasks and today's/future opportunity deadlines, milestones, applications, planned study sessions and MCAT targets. It shows six total source links. Past non-task deadlines remain available in their original modules.
- Due reminders remain a separate bounded list with a count. Active opportunities remain accessible from a dedicated link.
- Grouped navigation retains every existing route. Sections collapse with native disclosure controls; mobile has an explicit navigation toggle. Groups reopen on route changes.
- Quick actions link to existing task, hours, opportunity and contact forms. No duplicate capture system was added.

No migrations, schema changes, new dependencies or hosted changes. Dates still use America/New_York. Current Focus, blockers, timed scheduling, profile personalization and widget customization remain outside this milestone.

## Recovery and review

Baseline: `5e54e0c6e562c4eaa20e8ae7fff5ba1853fceb1c`.
Local checkpoint tag: `checkpoint/pre-command-center-5e54e0c`.
Implementation branch: `feat/daily-command-center`.
The change can be reverted as code; no data rollback is required.

## Validation

- Production build, TypeScript, ESLint and seven unit tests passed under Node 24.24.0.
- Added real-Supabase browser regressions for group membership, task completion/rescheduling, calendar propagation, filtered view-all links, stale updates, another owner's ID, and signed-out action replay.
- The real Supabase/browser/database suite was **not run**: the local Docker daemon is unavailable and Docker Desktop is not installed on this host. Existing ownership tests have not been re-certified by this change.
- A temporary fictional HTTP fixture outside the repository was used to manually exercise the running production build in the in-app browser. Inline completion, rescheduling, calendar propagation, filtered waiting tasks, and the mobile navigation toggle worked. This fixture does not implement or verify PostgreSQL RLS.
- Direct Playwright Chrome launch failed in the local sandbox. Automated accessibility tests were not run. The browser preview was inspected visually; a full responsive/accessibility pass remains a release check.

Before merge/release, use the repository's Node 24 and fresh local Supabase setup, then run `npm run build`, `npm run typecheck`, `npm run lint`, `npm run test:unit`, `npm run test:auth`, and `npm run db:test`. Do not reset an existing personal database to run tests. New browser regressions use the existing disposable fixture accounts and cleanup.
