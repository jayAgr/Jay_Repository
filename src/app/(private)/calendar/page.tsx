import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { readEvents } from "@/lib/events";
import { today } from "@/lib/dates";

export default async function CalendarPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const { supabase } = await requireUser();
  const { month: requested } = await searchParams;
  const month =
    requested &&
    /^\d{4}-(0[1-9]|1[0-2])$/.test(requested) &&
    Number(requested.slice(0, 4)) >= 1900 &&
    Number(requested.slice(0, 4)) < 2200
      ? requested
      : today().slice(0, 7);
  const first = new Date(`${month}-01T00:00:00Z`);
  const days = new Date(
    Date.UTC(first.getUTCFullYear(), first.getUTCMonth() + 1, 0),
  ).getUTCDate();
  const previous = new Date(first);
  previous.setUTCMonth(previous.getUTCMonth() - 1);
  const next = new Date(first);
  next.setUTCMonth(next.getUTCMonth() + 1);
  const events = (await readEvents(supabase)).filter((event) =>
    event.date.startsWith(month),
  );
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Calendar</h1>
          <p>All-day deadlines and actions · America/New_York</p>
        </div>
        <a className="button" href="/calendar/export">
          Download calendar (.ics)
        </a>
      </div>
      <nav className="pagination" aria-label="Calendar month">
        <Link href={`?month=${previous.toISOString().slice(0, 7)}`}>
          ← Previous month
        </Link>
        <strong>{month}</strong>
        <Link href={`?month=${next.toISOString().slice(0, 7)}`}>
          Next month →
        </Link>
      </nav>
      <div className="calendar-grid">
        {Array.from({ length: days }, (_, i) => {
          const date = `${month}-${String(i + 1).padStart(2, "0")}`;
          return (
            <section key={date} className="calendar-day">
              <h2>
                <time dateTime={date}>
                  {i + 1} ·{" "}
                  {new Date(`${date}T12:00:00Z`).toLocaleDateString("en-US", {
                    weekday: "short",
                    timeZone: "UTC",
                  })}
                </time>
              </h2>
              <ul>
                {events
                  .filter((event) => event.date === date)
                  .map((event) => (
                    <li key={event.id}>
                      <Link href={event.href}>{event.label}</Link>
                      <span className="muted"> · {event.kind}</span>
                    </li>
                  ))}
              </ul>
            </section>
          );
        })}
      </div>
      <p className="muted">
        An exported file is a snapshot, not live calendar synchronization.
      </p>
    </>
  );
}
