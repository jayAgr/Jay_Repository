# Product vision and roadmap

## Vision

A private, connected pre-med and college command center for opportunities, academics, research, clinical experience, service, networking, projects, personal interests, MCAT preparation, applications, milestones and reflections.

Accounts, secure cloud access, email/calendar integrations, reminders, AI assistance, opportunity discovery, private attachments, hours, analytics and multiple views remain part of the vision. Building a manual baseline does not remove those later capabilities.

## Implemented local baseline

Phase 1's opportunity workflow is functional: add → categorize/filter → connect tasks/contacts → update status/next action → archive or record an outcome. It includes authentication, RLS, dashboard and exports.

Phases 2–3 now have connected manual workflows for experiences/hours, research/clinical/service/personal interests, projects/entrepreneurship, milestones/timeline, academics/requirements, MCAT study and medical school application planning. Contacts and tasks are reused rather than duplicated. Private files, all-day calendar, in-app reminders, analytics, exports and tested record recovery are implemented locally.

See `status.md` for exact supported behavior, scaling limits and evidence. These are practical first versions, not claims of official degree audits, medical-school portal automation or production readiness.

## Still planned / externally blocked

- Hosted development/production Supabase and hosting, real cross-device access, verified email/recovery, monitoring and provider backups. No hosted changes were authorized or made.
- Email/calendar OAuth adapters, scoped credentials and consent, live synchronization/delivery.
- Scheduled reminder delivery, notification preferences and operational retry handling.
- AI provider, record-selection consent and reviewable suggestions with cost limits.
- Approved discovery sources/providers and candidate review/import.
- Richer views and usability refinements based on actual use; meeting-time/time-zone settings, high-volume relation search, and automated document recovery.

No external connection is represented as working merely because an interface exists. The Integrations screen and `integrations.md` distinguish manual alternatives from live provider work.

## Decisions still open

Final product name; provider/hosting setup and budgets; actual university/program requirements; integration scope/consent; production recovery/retention policies; real-user usability feedback. Default planning uses America/New_York and a single private owner per record. Collaboration/public signup require a deliberate future design.
