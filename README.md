# Fieldnotes

A personal pre-med and college command center, starting with opportunity tracking. **Fieldnotes is a working name.**

## Current state

Step 1 provides a responsive introduction page and the application foundation. There is no authentication, database connection, record entry, or persistence yet. The page describes planned functionality; it does not contain personal records.

## Run locally

Install [Node.js](https://nodejs.org/) **24 LTS**, which includes npm, and Git. Then run these commands in a terminal:

```sh
git clone https://github.com/jayAgr/Jay_Repository.git
cd Jay_Repository
npm ci
npm run dev
```

If you already have the checkout, open its folder and begin with `npm ci`. If using nvm, `nvm install` and `nvm use` read the included `.nvmrc`.

Open **http://localhost:3000** in your browser. If that port is occupied, use the address printed by Next.js. Edit `src/app/page.tsx` to change the page; development mode refreshes it automatically. Stop the server with **Ctrl+C**.

No environment variables, Supabase account, or credentials are required for this step. After this commit is pushed, the clone command above retrieves it; a local commit alone does not update GitHub.

## Validate and run a production build

```sh
npm run build
npm run typecheck
npm run lint
npm start
```

The build checks that Next.js can prepare the app for deployment. The type check checks TypeScript, and lint checks common code issues. `npm start` serves the previously built app; stop the development server first if it uses the same port.

## Project map

- `src/app/page.tsx`: home page, using React components and a small list of planned workflow steps.
- `src/app/layout.tsx`: shared HTML shell and page metadata.
- `src/app/globals.css`: shared styling, mobile layout, keyboard focus, and reduced-motion support.
- `docs/product-plan.md`: vision, phases, and current scope.
- `docs/architecture.md`: technical decisions and the proposed shared task/contact model.
- `package.json`: commands and external packages; `package-lock.json` records exact resolved versions.
- `.env.example`: configuration guidance with no credentials.

## Privacy

GitHub holds source code, configuration templates, migrations, and fictional examples only. Future real records belong in a private database and private file storage. Never commit credentials, exports, CVs, transcripts, or real personal records. Local `.env` files and `private-data/` are ignored, but always inspect staged changes: ignore rules alone cannot guarantee privacy.

## Local database development

Step 2 adds the local schema, fictional fixtures, and database access tests. No hosted project is linked or modified. The web app still has no Supabase connection.

Install Docker Desktop (or Docker Engine with daemon access), start Docker, then run `npm ci` to install the pinned Supabase CLI. No Supabase cloud account/token is required for the local stack.

From the repository root:

```sh
npm run db:start
npm run db:test
npm run db:stop
```

`db:start` uses `supabase db start` to run PostgreSQL only; the authentication web service, API, and Studio are not needed for Step 2. It downloads the database image and initializes a new local database with migrations and fictional seed records on first startup. It therefore applies schema changes; it is not just a preview. `db:test` runs the pgTAP assertions in a transaction and rolls back test mutations. Subsequent starts preserve database volumes; they do not necessarily apply newly added migration files. Use `npx supabase migration up` for later additive migrations after review.

In this managed cloud environment, the default image registry is blocked. Use Supabase's supported registry setting for startup and tests:

```sh
SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npm run db:start
SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io npm run db:test
```

Full-stack `supabase start` currently hits an authentication-container health-check/proxy incompatibility here. Database-only startup avoids launching services outside Step 2; it does not ignore unhealthy database checks. Resolve and test full-stack startup when authentication is added in Step 3.

The fictional seed accounts have no passwords or usable login credentials; tests simulate authenticated identities inside SQL. They do not test sign-in. Fixtures use reserved `example.test` email addresses. The suite expects the original seed fixtures, so do not edit them through local tools before testing.

Do not run `supabase db reset`, `db push`, link a hosted project, or apply this seed to a real-data database without a separate review. Reset deletes local records. Never use a reset to apply changes to data you want to keep. See [the schema review](docs/database-review.md) for columns, permissions, deletion behavior, and tradeoffs.

## Next

Step 3 adds authentication screens, session handling, protected routes, and web-app database configuration. See the documents in `docs/` for the approved plan.
