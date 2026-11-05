# A short reading path

You do not need to understand every file at once. Start with one opportunity's trip through the application:

1. `src/app/(private)/opportunities/new/page.tsx` names the page. Next.js maps folders to addresses.
2. `src/features/records/config.ts` describes the opportunity's fields. The shared form presents these fields; it is not a new database model.
3. `editor.tsx` collects input. Client code runs in the browser, where users can modify requests, so its checks alone are never enough.
4. `actions.ts` reauthenticates and `validation.ts` accepts only the intended fields and values. This server code saves through the user's Supabase connection.
5. The SQL migration defines the table and permission rules. Row-level security checks ownership; foreign keys keep related records consistent.
6. The detail page reads the saved record, with tasks and contacts linked by stable IDs. Reusing a person or action means linking the same record, not copying it.

Generated `database.types.ts` and `package-lock.json` are machine-maintained and account for many lines. Learn the small feature files first. After a schema change, create a NEW migration and regenerate types rather than editing an already applied migration.

## Useful Git habits

- `git status`: see local changes.
- `git diff`: read unstaged changes; `git diff --cached` reviews the next commit.
- `git log --oneline`: inspect the saved checkpoints.
- `git show --stat <commit>`: see what a checkpoint changed.
- A commit is local history. Push publishes it to GitHub; it does not deploy the app or back up database records.

## Why several kinds of tests?

Unit tests check small rules such as dates and priority ordering. Database tests verify permissions/relationships using real database roles. Browser tests exercise the actual login/forms/database connection. Accessibility scans check common issues but do not replace keyboard and screen-reader feedback.

Authentication establishes identity; authorization decides what that identity may read or change. The app uses both. Public project settings identify Supabase; the user's session grants owner-scoped access. Administrative keys stay out of browser code and exports.
