# Implementation checkpoints

Each checkpoint is a local Git commit. Hosted deployment and real-data readiness are separate.

## Opportunity workflow

Implemented create/edit/detail/search/status/category filters, pagination, archive/restore, shared task/contact forms, explicit opportunity relationships, date-based dashboard sections, and a paginated private JSON export. Next action is the earliest dated linked to-do task, followed by undated tasks. Waiting tasks appear separately on the dashboard. All writes validate allowed fields on the server and retain database RLS.

Validation: production build, TypeScript, lint, and 8 Chromium workflows, including create/link/edit/archive/restore/export. The workflow test caught ambiguous implicit select labels; explicit label associations corrected the controls rather than weakening the assertion.

## Connected experiences and planning

Added experiences/hours, projects, milestones, courses/requirements, MCAT/study, applications, contacts/mentors, in-app reminders, relational shared-task links, calendar/timeline, analytics and all-record JSON export. Applied only an additive local migration. See `modules.md` for supported behavior and limits.

Validation: 407 SQL assertions and 9 browser workflows pass; build/type/lint pass. No hosted services or real records were used.

## Private documents and recovery

Implemented a private Storage bucket, owner-scoped metadata/downloads, record attachments, type/size/signature validation, confirmed deletion, JSON/CSV/ZIP/calendar exports, and atomic empty-workspace record recovery. Extended the managed-cloud loopback health compatibility fix to Storage. See `files-and-recovery.md` for exact guarantees and limits.

Validation: 11 browser workflows, 436 SQL assertions, 5 unit tests, build/type/lint pass. Recovery uses an actual exported linked workspace and new temporary owner. Storage's direct-SQL deletion protection remains enabled; real API permissions are tested.
