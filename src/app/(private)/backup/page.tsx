import { requireUser } from "@/lib/auth";
import { RestoreForm } from "./restore-form";
export default async function BackupPage() {
  await requireUser();
  return (
    <>
      <h1>Exports & backups</h1>
      <p>
        Download your data for safekeeping. These files contain private
        information; store them securely.
      </p>
      <div className="record-grid">
        <section className="record-card">
          <h2>Structured records</h2>
          <p>
            All personal records and links, without account credentials or file
            binaries.
          </p>
          <a className="button" href="/export">
            Download records JSON
          </a>
        </section>
        <section className="record-card">
          <h2>Records + documents</h2>
          <p>
            A ZIP with records, file manifest and private document bytes. Up to
            100 files / 50 MiB.
          </p>
          <a className="button" href="/backup/download">
            Download full ZIP
          </a>
        </section>
        <section className="record-card">
          <h2>Spreadsheet view</h2>
          <p>Opportunity fields in a spreadsheet-safe CSV.</p>
          <a className="button" href="/export?format=csv">
            Download opportunity CSV
          </a>
        </section>
      </div>
      <h2>Restore records</h2>
      <p>
        Version 2 records JSON only. Restore is atomic, reassigns ownership to
        you, and refuses a workspace with existing records. It does not merge or
        overwrite. IDs are preserved, so it cannot clone records that still
        exist in the same database. ZIP documents can be recovered by
        re-uploading the corresponding files; automated file restore is not
        implemented.
      </p>
      <RestoreForm />
      <p className="muted">
        Production snapshots, scheduled backups and recovery operations are not
        configured. Exports are user-triggered snapshots, not continuous
        backups.
      </p>
    </>
  );
}
