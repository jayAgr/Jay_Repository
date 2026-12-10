# Current product status

## Working locally

- Private email/password authentication, sign-out, persistent/refreshed sessions, server-protected routes, forged-cookie rejection and row-level ownership.
- Opportunity creation/editing, details, category/status/search filters, pagination, archiving/restoring and source links.
- One shared task system with due dates, priorities, completion timestamps and explicit relationships across modules.
- Reusable contacts/mentors, relationship type, last-contacted date and backlinks showing connected records.
- Research, clinical, service and personal-interest experiences, reflection notes, mentor/opportunity connections and dated minutes/hours logging.
- Projects/entrepreneurship, shared actions, milestones and timeline planning.
- Courses, terms, credits, grades and manually verified degree requirements with course links.
- MCAT exam targets, goal scores, study sessions and study-time totals.
- Medical school application planning with school, cycle, status, contact and deadlines.
- Command Center with overdue/today/unscheduled/waiting groups, inline task completion/rescheduling, bounded upcoming dates, grouped navigation; persistent in-app reminders; calendar/timeline; analytics from entered records.
- Private document upload/download, optional record attachment, owner-scoped Storage and confirmed deletion.
- JSON/CSV/ZIP/calendar exports; atomic empty-workspace record recovery preserving links and reassigned ownership.
- Responsive forms/navigation, keyboard focus/skip links, automated accessibility checks and local test/CI configuration.

## Architecture prepared, not connected

Email import, provider calendar synchronization, AI recommendations, automated opportunity discovery and scheduled external reminder delivery. Provider-neutral interfaces and security requirements are documented in `integrations.md`; the UI reports each actual connection state. There are no fake integrations or outbound sends.

## Not production-deployed

No hosted Supabase database or hosting service was changed. The app persists to the local development database. To use it across devices with real records, provision and authorize a hosted project/deployment, configure its secure settings, verify production ownership/auth/Storage behavior, and establish recoverable backups. Use fictional records until that validation is complete. Email recovery/delivery, production monitoring and provider backups remain external setup work.

## Limits and intentionally modest behavior

- Planning tools use manual entries and do not certify degree requirements, official deadlines, hours or admissions outcomes.
- Today's date uses America/New_York; no per-user time-zone setting yet.
- Calendar entries are all-day dates; no meeting-time editor or two-way sync.
- Due reminders are evaluated on visits; the app does not send background email/push notifications.
- Reference pickers cap at 1,000 options; list screens paginate 50. Command Center task groups show six rows with exact counts and filtered links to all matching tasks; upcoming shows the next six dates. High-volume pickers and richer analytical views can evolve without replacing the database.
- Files: 10 MiB each; ZIP: 100 documents / 50 MiB of document data. No malware scanning/inline preview. Record JSON restore: 10 MiB, version 2, empty workspace only. ZIP documents are recovered by re-uploading, not automatic binary restore.
- Exports are user-triggered, multi-query snapshots; pause edits for consistency. Provider-level automated backups are not configured.
- CI is configured but has not been run on GitHub in this session. Local checks and a fresh local installation are verified.

See `progress.md` for implementation checkpoints, `modules.md` for connected data, and `files-and-recovery.md` for recovery behavior.

Command Center implementation and current validation limits: [milestone notes](command-center.md).
