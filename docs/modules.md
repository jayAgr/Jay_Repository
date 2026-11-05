# Connected planning modules

## Implemented local workflows

- Opportunities: capture, edit, categorize, search/filter, archive/restore, link tasks and people, see the next action.
- Tasks: independent actions with state, priority, follow-up dates, completion timestamps and archive/restore. Editing a completed task preserves its original completion time.
- Contacts: reusable people with relationship type, organization, email, last-contacted date and notes. Tasks and opportunities can link contacts; experiences, projects and applications can select a primary contact.
- Experiences: research, clinical, service and personal-interest activities in one experience model, with kind filters, date ranges, notes, optional opportunity/mentor and shared tasks.
- Hours: dated minute entries tied to experiences. Minutes must be whole, positive and at most 1,440 per entry. Analytics derives hours from these entries rather than duplicate totals.
- Projects: project/entrepreneurship ideas, statuses, target dates, collaborator, milestones and shared tasks.
- Academics: manually entered courses, terms, credits, grades and degree requirements. Explicit requirement–course joins connect the plan. The app does not import or certify OSU requirements.
- MCAT: exam targets, score goals, study sessions/topics/minutes and shared actions. The app does not register exams or predict scores.
- Applications: school/cycle/status/deadline planning, contact context and shared tasks. No submissions or official portal integration.
- Milestones: dated goals, optionally linked to projects, with shared actions.
- Reminders: dated, persistent in-app items, shown when you visit the dashboard; editable/dismissible through the reminder record. No background email/push delivery yet.
- Calendar/timeline: open dated records from the same source tables; .ics export is a snapshot, not synchronization. All-day planning dates use America/New_York for today's dashboard boundary.
- Analytics: entered experience hours, completed credits, MCAT study time and task completion counts; no inferred admissions predictions.

## Data and access

`20261105000100_connected_planning.sql` adds ten concrete tables and seven explicit relationship tables. All have owner IDs, timestamps, RLS and same-owner foreign keys. Optional primary references become null if removed; deleting a relationship preserves endpoints. Hours/study rows require their parent, so ordinary parent deletion cannot silently discard logs. Archiving is the normal UI path.

The shared form/list components are presentation reuse only. Field definitions whitelist tables, fields and valid values; server validation rejects unsupported input. There is no generic entity table or unchecked record-type/ID pair. Dynamic form queries validate at runtime; specific application queries also use generated schema types.

Lists paginate 50 rows at a time. Reference dropdowns show up to 1,000 records; a searchable relation picker is a future scaling improvement. Exports paginate every table and don't silently stop at the API row limit. Dashboard attention sections cap at 1,000 records and disclose that cap. Analytics/calendar read all owned rows.

## Validation checkpoint

Production build, TypeScript, lint, 407 SQL assertions and 9 Chromium workflows pass. The expanded SQL suite verifies anonymous CRUD denial, own visibility/writes, foreign visibility/update/delete denial, ownership transfer denial, same-owner parent/link integrity, duplicate links, timestamps and domain checks. Browser coverage includes hours, entrepreneurship/project milestones, course–requirement links, MCAT study, applications, due reminders, calendar export, timeline and a narrow mobile viewport.
