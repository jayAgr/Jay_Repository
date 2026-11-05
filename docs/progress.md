# Implementation checkpoints

Each checkpoint is a local Git commit. Hosted deployment and real-data readiness are separate.

## Opportunity workflow

Implemented create/edit/detail/search/status/category filters, pagination, archive/restore, shared task/contact forms, explicit opportunity relationships, date-based dashboard sections, and a paginated private JSON export. Next action is the earliest dated linked to-do task, followed by undated tasks. Waiting tasks appear separately on the dashboard. All writes validate allowed fields on the server and retain database RLS.

Validation: production build, TypeScript, lint, and 8 Chromium workflows, including create/link/edit/archive/restore/export. The workflow test caught ambiguous implicit select labels; explicit label associations corrected the controls rather than weakening the assertion.
