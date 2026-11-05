import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { readEvents } from "@/lib/events";
export default async function TimelinePage() {
  const { supabase } = await requireUser();
  const events = await readEvents(supabase);
  return (
    <>
      <h1>Your timeline</h1>
      <p>
        Open milestones, actions, study sessions, reminders and deadlines in
        date order.
      </p>
      <ol className="timeline">
        {events.map((event) => (
          <li key={event.id}>
            <time dateTime={event.date}>{event.date}</time>
            <div>
              <Link href={event.href}>{event.label}</Link>
              <p className="muted">{event.kind}</p>
            </div>
          </li>
        ))}
      </ol>
      {!events.length && <p>No dated plans yet.</p>}
    </>
  );
}
