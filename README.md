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

## Next

Step 2 introduces Supabase database migrations and ownership/access-control tests using fictional data. Authentication screens follow in Step 3. See the documents in `docs/` for the approved plan.
