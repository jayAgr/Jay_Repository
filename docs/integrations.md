# External integrations: boundaries, not live connections

No email account, calendar provider, AI service, discovery source, hosted database or hosting account is connected by this implementation. The integrations screen reports this accurately. Local calendar exports, manual source URLs, date-based priorities and in-app reminders are working.

`src/features/integrations/contracts.ts` defines normalized inputs/results for future server-side adapters. There are no fake provider calls or buttons claiming a connection succeeded. Add a real adapter only after selecting a provider, configuring its account/scopes and testing its authorization.

| Capability | Available now | Remaining outside setup |
| --- | --- | --- |
| Email | Contacts, follow-up tasks, notes | OAuth app/account consent and selected-message import adapter. Sending requires explicit user intent. |
| Calendar | Month view, timeline, escaped .ics export | Provider OAuth and one-way event creation; store external IDs and retry idempotently. Two-way sync requires conflict rules. |
| AI | Transparent date/priority ordering | Chosen provider, server credential, budget limits and explicit selection of records to share. Suggestions must be reviewed before applying changes. |
| Discovery | Manual opportunity capture with source URL | Approved sources/provider, access rules and normalized suggestions for review. Never turn user URLs into unrestricted server fetches. |
| Reminders | Persistent due reminders when the dashboard is visited | Scheduler, delivery provider, delivery state/retries/idempotency and opt-in notification preferences. |
| Cloud access | Supabase-compatible app and migrations, local Auth/Storage | Separate hosted development/production projects, secure settings, hosting deployment and production validation. No hosted changes have been made. |

## Security requirements when implementing adapters

- Bind each connection to its authenticated owner. Never trust a connection ID alone.
- OAuth state must be signed, short-lived and tied to the session; use PKCE where supported and exact registered redirect URLs. Use minimum provider scopes.
- Keep refresh tokens encrypted in server-controlled storage, with encryption keys in secure environment settings. They must not appear in browser bundles, exports, logs, notes or source control. Do not create token tables until an actual provider/storage design is selected.
- Verify webhook signatures, timestamps and replay protection. Background jobs must use owner-scoped queries or narrowly controlled service privileges, not a general public admin endpoint.
- Provider APIs need destination allowlists, timeouts, bounded responses, rate limits and retries. Discovery must respect source access/usage terms; no scraping or access bypass is implemented.
- AI receives only necessary selected records. No blanket access to documents or the database. Use cost caps and treat model output as untrusted suggestions, never executable SQL or automatic outbound communication.
- Separate configuration presence from readiness: an API-key variable alone does not establish that a provider works. Test actual operations before changing the UI from not connected.

## Production work still required

Provision hosting and a separate Supabase project through the user's authorized environment settings. Review/apply migrations without development seed accounts, disable public signup, invite the intended owner, configure recovery/email and HTTPS redirects, verify production cookie/RLS/Storage behavior, and establish/restore-test provider backups. Use fictional data for deployment checks before real personal records. This task changes local development only.
