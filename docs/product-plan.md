# Product plan

## Vision

A private, connected pre-med and college command center for opportunities, academics, research, clinical experience, service, networking, projects, personal interests, MCAT preparation, applications, milestones, and reflection links.

Long-term capabilities include accounts, cross-device cloud synchronization, email/calendar integrations, reminders, AI assistance, opportunity discovery, private attachments, hours logging, analytics, and list/calendar/timeline/board views. These are deferred features, not permanent exclusions.

## Current state: Steps 1–3

Working: application shell, responsive introduction page, and a local database schema with fictional fixtures and access-control tests. The app now has private email/password sign-in, persistent sessions, server-protected pages, and a read-only RLS-protected opportunity connection. Creating/editing records, integrations, and hosted deployment are still future work. Fieldnotes is a provisional product name.

## Phase 1: private opportunity tracking

Add an opportunity → categorize it → track status → record tasks, dates, and contacts → update it → see what needs attention.

Deliver sign-in/out, private cloud persistence, create/view/edit/archive, category/status filtering, shared tasks and contacts, an attention dashboard, export, and mobile accessibility. Initially restrict account creation to the owner, while testing isolation with separate test users.

Build order:
1. Application foundation and documentation.
2. Database schema, migrations, fictional seed data, and ownership tests.
3. Authentication and protected pages.
4. Create and list opportunities with cloud persistence.
5. Opportunity details, editing, filtering, and archiving.
6. Tasks and contacts linked to opportunities.
7. Dashboard, export, and full-workflow checks.

## Phase 2: connected planning and experiences

Incrementally add experiences/hours, private attachments, milestones, reminders, calendar views, and a narrow calendar integration. Define each workflow before implementing it.

## Phase 3: broader planning and assistance

Academics/degree and MCAT planning, medical school applications, richer networking, email, discovery, AI, analytics, and additional views. This is direction, not a fixed delivery schedule.

## Decisions still open

Final product name; hosting and Supabase project configuration; precise dashboard rules; integration providers/scopes; backup/recovery arrangements; definitions of future modules. Real records are introduced only after authentication, access control, and recovery have been verified.
