# Fieldnotes

A personal pre-med and college command center, starting with opportunities. **Fieldnotes is a working name.**

## What works now

Steps 1–3 provide a responsive introduction page, a local database with ownership rules, private email/password sign-in and sign-out, persistent sessions, protected dashboard/opportunity routes, and a read-only opportunity view. Creating/editing opportunities comes in Step 4. No hosted project is configured or modified; real personal records are not ready for use yet.

## Prerequisites

Install [Node.js 24 LTS](https://nodejs.org/), Git, and Docker Desktop (or Docker Engine with daemon access). Node includes npm. Keep Docker running. If using nvm, `nvm install` and `nvm use` read `.nvmrc`.

After these commits are pushed, a fresh checkout starts with:

```sh
git clone https://github.com/jayAgr/Jay_Repository.git
cd Jay_Repository
npm ci
```

If you already have the checkout, open its folder and start with `npm ci`. A local commit does not update GitHub until pushed.

## Run locally

```sh
npm run db:start
npm run db:env
npm run dev
```

`db:start` starts the full LOCAL Supabase stack. First startup downloads service images, applies migrations, and seeds fictional records. Later starts preserve local volumes. `db:env` writes only the local URL and public publishable key to ignored `.env.local`; it refuses to overwrite an existing file. No cloud account or token is needed. Never put a service-role/secret key in a `NEXT_PUBLIC_` variable.

Open the app at the local address printed by Next.js (normally port 3000). Edit `src/app/page.tsx` to change the introduction. Development mode refreshes the page automatically. Stop Next.js with Ctrl+C; stop local Supabase with `npm run db:stop` (preserves data). `npm run db:start:postgres` starts only PostgreSQL for database work; stop that first before starting the full stack.

Public signup is disabled. Seed accounts have no passwords and cannot sign in. To explore manually, use **local** Supabase Studio's Authentication/Users tools to create a fictional email/password account. It will start with no opportunities. Never use real passwords or records for local tests. The browser suite creates and cleans up its own temporary accounts automatically.

The database suite currently requires the original two seed users and untouched seed records. Run it before manually provisioning extra local users; it intentionally fails if unexpected users/data are present. Do not reset a database containing work you want to keep.

### Managed cloud environment

This environment blocks the default image registry, and BusyBox's auth health check ignores `NO_PROXY`. Before starting the full stack here:

```sh
npm run db:prepare:cloud
SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npm run db:start
npm run db:env
```

If a PostgreSQL-only stack is already running, use `npm run db:stop` first; volumes are preserved. `db:prepare:cloud` builds a documented local adaptation of the verified auth image. It bypasses the proxy **only for the exact loopback health-check URL**. External requests, TLS verification, and authentication remain intact. See [authentication notes](docs/authentication.md). This compatibility build is unnecessary on ordinary desktops without this proxy issue.

## Validate

```sh
npm run build
npm run typecheck
npm run lint
npm run db:test
npx playwright install chromium
npm run test:auth
```

In this managed environment, use:

```sh
SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npm run db:test
PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm run test:auth
```

The browser suite requires the full local stack and matching `.env.local`. It serves the production build on port 3100, checks real sign-in/session/RLS behavior, then deletes its fictional users and records. Build again before testing changed code. It refuses a non-local project. Passwords are random and kept in memory; traces/screenshots are disabled to avoid retaining session data. Database tests run 145 assertions and roll back mutations. These tests do not validate a hosted production deployment.

`npm start` serves the built app for manual checks; stop development mode first if using the same port.

## Project map

- `src/app`: public page, login form/server action, private pages, and sign-out action.
- `src/lib/supabase`: browser/server clients, public configuration, generated schema types.
- `src/lib/auth.ts`: server-side verified-user requirement.
- `src/proxy.ts`: session-cookie refresh and route redirects; pages also verify users.
- `supabase`: local settings, migration, fictional seeds, and database tests.
- `tests/e2e/auth.spec.ts`: browser auth tests and temporary local fixtures.
- `scripts/configure-local-env.mjs`: safe local public configuration generation.
- `tooling/local-auth`: managed-cloud health-check compatibility image.
- `docs`: vision, architecture, schema/access rules, auth setup and validation.
- `.env.example`: placeholder names only; `package-lock.json`: exact dependency versions.

## Privacy and database changes

GitHub holds code, configuration templates, migrations, and fictional examples only. Private records belong in a private database/storage. Never commit credentials, exports, CVs, transcripts, or real records. Local `.env` files, `private-data/`, runtime state, and test output are ignored, but always review staged changes.

No hosted database is linked. Do not use `db push`, link a hosted project, apply seeds remotely, or reset a database without a separate review. `supabase db reset` deletes local records. For reviewed additive local changes, use `npx supabase migration up` (local by default in CLI 3). Keep development and production separate.

## Next

Step 4 adds creating opportunities with validation and a more useful list. See [the product plan](docs/product-plan.md).
