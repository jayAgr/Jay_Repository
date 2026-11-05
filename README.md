# Fieldnotes

A private pre-med and college command center. **Fieldnotes is a working name.**

The local app now supports opportunities, shared tasks, contacts/mentors, experiences/hours, projects, academic/degree plans, MCAT preparation, application plans, milestones, calendar/timeline, in-app reminders, analytics and private documents. Authentication and database/Storage ownership rules are tested. See [current status and limits](docs/status.md).

Email, calendar sync, AI and discovery providers are **not connected**. No hosted database/deployment was changed. This remains a development application using fictional data until production configuration and recovery are verified.

## Install

Install [Node.js 24 LTS](https://nodejs.org/), Git and Docker Desktop (or Docker Engine with daemon access). Node includes npm; keep Docker running. With nvm, `nvm install` / `nvm use` reads `.nvmrc`.

```sh
git clone https://github.com/jayAgr/Jay_Repository.git
cd Jay_Repository
npm ci
```

For an existing checkout, open its folder and run `npm ci`. The clone retrieves these changes only after their commits have been pushed; a local commit alone does not update GitHub.

## Start locally

```sh
npm run db:start
npm run db:env
npm run dev
```

The first command starts LOCAL Supabase and applies migrations/fictional seeds on a new database. `db:env` writes only its local URL/public publishable key to ignored `.env.local` and refuses to overwrite an existing file. Skip `db:env` when your `.env.local` is already configured. No Supabase cloud token is needed. Never put a service-role/secret key in a `NEXT_PUBLIC_` variable.

Open the local app address printed by Next.js (normally port 3000). Stop it with Ctrl+C. `npm run db:stop` stops Supabase and preserves volumes. `npm run db:start:postgres` is available for PostgreSQL-only work; stop that mode before starting the full stack.

Public signup is disabled. In **local Supabase Studio → Authentication/Users**, create a fictional email/password user to explore manually. It starts with an empty workspace; use Opportunities → Add opportunity, then Tasks/People and link them on the opportunity's detail page. The two seed users are passwordless database fixtures, not demo logins. Do not put real credentials or records in the development setup.

### Managed cloud environment

This environment needs local image adaptations for BusyBox loopback health checks, and Docker Hub as its permitted registry:

```sh
npm run db:prepare:cloud
SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npm run db:start
npm run db:env
npm run dev
```

If PostgreSQL-only mode is running, stop it normally first. The adaptations preserve original authentication and external proxies; only exact local health requests skip the proxy. Digests/tags are pinned to CLI 3.0.0. See [Auth](docs/authentication.md) and [Storage](docs/files-and-recovery.md). Ordinary desktops without this proxy issue use the original images.

A complete fresh database installation and all migrations were verified separately. In an existing database created with Storage disabled, first enable/restart Storage, then run `npx supabase migration up` (local by default in CLI 3). Never reset a database to apply changes to records you want to keep.

## Validate

```sh
npm run build
npm run typecheck
npm run lint
npm run test:unit
npx playwright install chromium
npm run test:auth
npm run db:test
```

In this managed environment, use installed Chromium and the allowed registry:

```sh
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:auth
SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npm run db:test
```

Browser tests serve the production build on port 3100; rebuild after source changes. They require full local Supabase and matching `.env.local`, create temporary fictional users/data/documents, and clean them up. Tests cover real auth/RLS, CRUD/links, planning/hours, file access, recovery, expired stored-session refresh, forged cookies and mobile accessibility. Traces/screenshots are disabled so sessions are not retained as artifacts.

Database tests run 436 assertions in rolled-back transactions. Their isolation checks expect the two original seed users and untouched fixtures. Run them before manually adding developer users, or use a separate fresh test project. Do not delete/reset a database containing personal work just to run tests. Unit tests cover priorities, server validation, calendar dates, CSV and ICS safety. In command sandboxes that restrict subprocesses, use an execution mode that actually runs the individual tests, not only the test-file wrapper.

`.github/workflows/ci.yml` defines the same fresh local workflow for GitHub Actions, with no external provider secrets. It has not been executed remotely in this session. `npm start` serves the built app for manual production-mode checks.

## Project map

| Location | Responsibility |
| --- | --- |
| `src/app` | Named pages, server actions and download endpoints. `(private)` is a route group, not part of the URL. |
| `src/features/records` | Shared form/list presentation, whitelisted fields, validation and explicit relationship views. |
| `src/features/planning` | Concrete experience/planning field definitions. |
| `src/features/opportunities`, `files` | Feature-specific relationships and private upload logic. |
| `src/features/integrations` | Provider-neutral contracts; no connected services. |
| `src/lib/auth.ts`, `supabase` | Verified-user access and supported browser/server clients. |
| `src/lib/supabase/database.types.ts` | Generated schema types; regenerate after migrations, don't edit by hand. |
| `supabase/migrations` | Versioned schema/permission changes. No real records. |
| `supabase/tests`, `tests` | Database, browser and focused unit tests. |
| `scripts`, `tooling` | Local configuration generation and managed-cloud compatibility builds. |
| `docs` | Vision, status, architecture, setup, validation and limits. |

The database has separate opportunity/task/contact/experience/planning tables and explicit joins. Reusing forms does not create a generic entity database. Every personal table enforces ownership; linked records must belong to the same user. See [module guide](docs/modules.md).

## Privacy and recovery

GitHub holds code, templates, migrations and fictional examples only. Actual records belong in private database/Storage. Never commit credentials, exports, CVs, transcripts or real personal records. Ignored local configuration/test output is excluded, but always review staged changes.

The Backup screen downloads JSON records, spreadsheet-safe CSV and ZIP documents. Record restore is atomic, versioned, and refuses nonempty accounts. IDs/links are preserved and ownership is reassigned; original IDs cannot still exist in the same database. Document recovery is currently manual re-upload. Read [recovery guarantees and limits](docs/files-and-recovery.md) before depending on it.

No hosted project is linked. Do not run remote migrations, link a project, apply development seeds remotely or reset records without explicit review. Hosted backups, email recovery, external integrations and production deployment are separate work; see [integration setup boundaries](docs/integrations.md).
