import Link from "next/link";
import { requireUser } from "@/lib/auth";
export default async function IntegrationsPage() {
  await requireUser();
  return (
    <>
      <h1>Connections & assistance</h1>
      <p>
        Your local planning tools work without external accounts. The
        connections below are not enabled yet.
      </p>
      <div className="record-grid">
        <section className="record-card">
          <h2>Calendar</h2>
          <p>
            <strong>Manual export available.</strong> Download an all-day
            calendar snapshot. Google/Microsoft synchronization is not
            connected.
          </p>
          <a href="/calendar/export">Download .ics</a>
        </section>
        <section className="record-card">
          <h2>Email</h2>
          <p>
            <strong>Not connected.</strong> A future provider will import only
            messages you select using limited account permissions. No email is
            read or sent.
          </p>
        </section>
        <section className="record-card">
          <h2>AI assistance</h2>
          <p>
            <strong>Not connected.</strong> Today’s dashboard uses explicit
            dates and priorities. Future suggestions will use selected records
            and require review before changes.
          </p>
          <Link href="/dashboard">View date-based priorities</Link>
        </section>
        <section className="record-card">
          <h2>Opportunity discovery</h2>
          <p>
            <strong>Manual capture available.</strong> Save a source URL with an
            opportunity. Automated search providers are not connected.
          </p>
          <Link href="/opportunities/new">Capture an opportunity</Link>
        </section>
        <section className="record-card">
          <h2>Reminder delivery</h2>
          <p>
            <strong>In-app only.</strong> Due reminders appear on your dashboard
            when you visit. Background email or push delivery needs a scheduler
            and a delivery provider.
          </p>
          <Link href="/reminders">Manage reminders</Link>
        </section>
      </div>
    </>
  );
}
