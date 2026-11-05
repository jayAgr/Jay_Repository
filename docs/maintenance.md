# Dependency maintenance

Use Node 24 and `npm ci` with the committed lockfile. Update dependencies deliberately and rerun build, type checking, lint and the affected tests. Never disable TLS/integrity checks or blindly force audit-driven framework downgrades.

The ZIP library is pinned to patched fflate 0.8.3 after its malformed-ZIP advisory. The full npm audit is clean at this checkpoint.

ESLint 9.39.5 is retained because the React/import/accessibility plugins shipped by the current Next.js config do not yet declare ESLint 10 support. ESLint 10 was checked, but its invalid peers were not kept. npm reports a deprecation notice for 9; revisit this when the framework/plugin set supports the newer major together.

A narrow override supplies minimatch 11.0.1 to `@typescript-eslint/typescript-estree`, addressing GHSA-g3hv-75wg-m249 without downgrading Next.js. Installation, dependency-tree validation and lint pass with it. Remove the override when the upstream parser incorporates the patched dependency. Generated registry integrity values remain managed by npm.

CI uses fresh local Supabase with fictional records. No real provider account, production database or cloud credential belongs in that workflow. Keep auth artifacts/traces and exports out of public CI uploads.
