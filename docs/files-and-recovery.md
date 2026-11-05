# Private documents and recovery

## Private files

The `personal-documents` Storage bucket is private, limited to 10 MiB per file and PDF/text/PNG/JPEG/DOCX types. App uploads also check file signatures for binary types. Documents are not rendered inline, and this is not a malware-scanning service.

Objects use `<authenticated user UUID>/<attachment UUID>.<extension>`. Storage policies restrict every operation to the user's prefix. Attachment metadata has separate RLS, an owner/path constraint and same-owner foreign keys to optional opportunity, experience, project, task or application records. Deleting a related record detaches its file metadata; it does not delete the document. The UI supports standalone documents as well.

Downloads reauthenticate, query owner-scoped metadata, then use the user's Storage session. They return an attachment with `no-store`, `nosniff` and sandbox headers. There are no public links or long-lived signed URLs. Permanent deletion requires confirmation and uses the Storage API before removing metadata. Upload failures after object creation attempt compensating object cleanup; Storage and PostgreSQL are not one transaction.

## Local initialization

An existing database created while Storage was disabled lacks `storage.buckets`/`storage.objects`. Enable Storage and restart the preserved stack first, then apply the new migration with `npx supabase migration up`. Fresh initialization with Storage enabled initializes system schemas before application migrations.

The managed-cloud Storage health check has the same BusyBox `wget`/`NO_PROXY` issue as Auth. `tooling/local-storage` derives from the verified pinned upstream image and exempts only `http://127.0.0.1:5000/status` from the proxy. `db:prepare:cloud` now prepares both local compatibility images. Original users, credentials, external proxy paths and TLS verification remain unchanged. These adapted tags are local only, never pushed.

Supabase Storage prohibits direct SQL deletion from its system tables. Tests assert that vendor protection, then exercise allowed/forbidden deletion through the actual Storage API instead of disabling its safeguards.

## Exports

- `/export`: version 2 JSON containing all 23 record/link tables, paginated to avoid truncation. No account passwords, tokens or provider credentials. Files are excluded and declared as such.
- `/export?format=csv`: opportunity columns with quote escaping and formula-prefix neutralization, including whitespace-prefixed formulas.
- `/backup/download`: ZIP with records JSON, metadata manifest and document bytes named by attachment ID. Limit: 100 documents / 50 MiB of file data. A missing document aborts rather than silently omitting it.
- `/calendar/export`: open dated records as RFC 5545 all-day events. Text escaping and UTF-8 line folding protect calendar syntax. This is a snapshot, not calendar synchronization.

Exports can contain private records. Keep downloads outside public repositories and store them securely. They are user-triggered exports, not scheduled/provider backups; avoid editing simultaneously during a multi-query export if you need a consistent set of links.

## Record restore

The server accepts a version 2 records JSON file up to 10 MiB and calls `restore_records`. The security-invoker function enforces RLS, requires an authenticated user, accepts only the fixed table whitelist, and refuses any nonempty account. It reassigns each row's owner, preserves IDs and links, and inserts everything within one transaction. Any constraint failure rolls back every inserted row. It never deletes, merges or overwrites existing records.

IDs are preserved: this is recovery into an empty workspace after original records are gone (or into a fresh database), not cloning a source that still exists in the same database. Documents are backed up in the ZIP but currently recovered by manually re-uploading them; binary restore/metadata relinking is not automated. A failed record restore reports failure without exposing raw database details.

The recovery browser test exports a real temporary linked workspace, deletes only that generated test account, creates a new test user, imports the actual export, and verifies ownership and task links. It then verifies repeat restore is refused. The SQL suite also verifies rollback after a bad child row and preservation of other users' records.

## Validation

11 Chromium workflows, 436 database assertions and 5 unit tests pass. File tests upload/download actual bytes, reject a mismatched file signature, deny another user's download/upload/deletion, verify ZIP contents and use the real deletion UI. Unit checks cover validation, transparent priorities, CSV injection handling, impossible dates and ICS escaping/folding. All fixtures are fictional and cleaned up.
