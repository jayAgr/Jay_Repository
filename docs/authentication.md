# Authentication: Step 3

## Flow

1. A signed-out request for `/dashboard` or any `/opportunities/...` path redirects to `/login`.
2. The form sends email/password to a Next.js Server Action. Supabase Auth validates them; the app does not store passwords.
3. Supported `@supabase/ssr` helpers store the session in cookies. Next.js Proxy refreshes sessions and forwards refreshed cookies/cache headers. Private responses are not shared-cacheable.
4. Each private page independently calls `requireUser`, which verifies the user with `auth.getUser`. Layout and proxy redirects alone are not authorization.
5. The server database client sends the user's JWT with the public project key. The opportunity queries rely on RLS rather than a client-supplied owner filter: database RLS must restrict rows. It also checks returned owner IDs against the verified user as defense in depth.
6. Sign-out calls Supabase Auth, clears session cookies, and redirects to login. Later private requests must authenticate again.

Email/password is the initial method. No OAuth/email-link exchange occurs, so no callback route is necessary. There is no public signup form, and local Auth has signup/anonymous login disabled. Manually provision an account using local admin tools for development; hosted invitations, email delivery, recovery, and production deployment are not configured.

## Clients and configuration

`src/lib/supabase/server.ts` creates a fresh request-scoped server client using async Next.js cookies. `client.ts` provides the supported browser client for future interactive features; today's login uses server actions. `src/proxy.ts` implements current Next.js 16 Proxy conventions and forwards the SSR library's cookie/cache headers. Server Components cannot write cookies, so Proxy performs refresh before rendering.

`.env.local` contains the local URL and publishable key only. Both may be browser-visible; neither bypasses RLS. The service-role/admin key is never in the app environment. Tests read it in memory from local CLI status solely to create/remove fictional fixtures. `.env.example` contains placeholder values only. Avoid sharing auth cookies or CLI status output: those can contain secrets.

## Local startup diagnosis and fix

The managed Docker environment injects outbound HTTP/HTTPS proxies and localhost exclusions. Supabase CLI's auth health check invokes BusyBox `/usr/bin/wget` against `http://127.0.0.1:9999/health`. That wget ignores `NO_PROXY` and sent the loopback request to the outbound proxy, receiving HTTP 403. Adding more exclusions did not fix it. This was a false unhealthy result, not a failed password or disabled auth check.

`tooling/local-auth/Dockerfile` derives from the verified upstream GoTrue image digest used by CLI 3.0.0. It adds a small PATH wrapper in `/usr/local/bin/wget`: only the exact loopback auth health URL uses BusyBox's explicit `-Y off` setting; all other calls execute original wget unchanged. No TLS/signature/checksum checks are disabled. The upstream runtime user remains `supabase`.

`npm run db:prepare:cloud` builds that adaptation under the local `supabase/gotrue:v2.197.0` tag expected by the pinned CLI. That LOCAL tag now refers to our labeled compatibility image, not the unmodified upstream image. Nothing is pushed to a registry. If CLI/image versions change, review the pinned digest and expected tag together. Ordinary machines can pull/use the original image without this adaptation.

`SUPABASE_INTERNAL_IMAGE_REGISTRY=docker.io` selects the supported Docker Hub source because the default registry is blocked here. When transitioning from PostgreSQL-only mode, stop it normally before full-stack start: CLI otherwise sees an existing database and can leave other services stopped. Normal stop preserves volumes; no reset is needed.

## Validation

The full local stack starts successfully with healthy Auth, PostgreSQL, gateway, Studio, metadata, and mail service. Browser tests exercise real Supabase Auth and the production Next.js build, not mock sessions:

- Signed-out dashboard/opportunity paths redirect and show no records.
- Invalid credentials show a generic error.
- Sign-in survives reload/new tab; signed-in login visits redirect to dashboard.
- The application's query displays its user's opportunity and excludes other users' records.
- A real session identifies the correct user to Auth and returns only that user's rows through the RLS-protected API.
- Sign-out prevents subsequent private access.
- Signup is rejected by Auth itself.

Test users/passwords are generated in memory and removed after the suite, including their cascading records. The existing seed users remain passwordless. Artifacts that could capture session data are disabled/ignored. Database tests then verify the original fictional fixtures and access rules remain intact. Stored-session expiry/refresh and forged-cookie rejection are now exercised through the real proxy/Auth flow. Hosted email delivery and production behavior are not claimed tested. Production HTTPS configurations use Secure, SameSite=Lax cookies; local HTTP uses the supported development setting.
