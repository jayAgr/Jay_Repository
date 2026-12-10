import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { today } from "@/lib/dates";
import { readDashboard, readUpcoming } from "@/features/dashboard/data";
import { TaskRow } from "@/features/tasks/task-row";

const sections = [
  {
    title: "Overdue",
    description: "Decide what still needs your attention.",
    empty: "No overdue tasks.",
    query: "overdue",
  },
  {
    title: "Today",
    description: "Your actions for today.",
    empty:
      "Nothing due today. Choose an unscheduled task or add your next action.",
    query: "today",
  },
  {
    title: "Unscheduled",
    description: "Your backlog, without the urgency of a deadline.",
    empty: "No unscheduled tasks.",
    query: "unscheduled",
  },
  {
    title: "Waiting",
    description:
      "Responses and outcomes you’re waiting for. Dates are follow-up dates.",
    empty: "Nothing waiting on a response.",
    query: "waiting",
  },
];

export default async function DashboardPage() {
  const { supabase } = await requireUser();
  const day = today();
  const [groups, upcoming, reminders] = await Promise.all([
    readDashboard(supabase, day),
    readUpcoming(supabase, day),
    supabase
      .from("reminders")
      .select("id,title,remind_on", { count: "exact" })
      .eq("state", "pending")
      .lte("remind_on", day)
      .order("remind_on")
      .order("id")
      .limit(5),
  ]);
  if (reminders.error) throw new Error("Unable to load reminders.");
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T12:00:00Z`));
  return (
    <>
      <header className="command-heading">
        <p className="eyebrow">
          <time dateTime={day}>{dateLabel}</time>
        </p>
        <h1>Command Center</h1>
        <p className="command-intro">A little clarity for your next step.</p>
        <p className="muted">
          {groups[0].count} overdue · {groups[1].count} due today ·{" "}
          {groups[3].count} waiting
        </p>
      </header>
      <nav className="quick-actions" aria-label="Quick actions">
        <Link className="button compact" href="/tasks/new">
          Add task
        </Link>
        <Link className="button secondary compact" href="/hours/new">
          Log hours
        </Link>
        <Link className="button secondary compact" href="/opportunities/new">
          Add opportunity
        </Link>
        <Link className="button secondary compact" href="/contacts/new">
          Add contact
        </Link>
      </nav>
      {groups.every((group) => group.count === 0) &&
        upcoming.length === 0 &&
        !reminders.count && (
          <section className="getting-started" aria-labelledby="start-title">
            <h2 id="start-title">Start with one next step</h2>
            <p>
              Add a task you want to move forward, or save an opportunity you’re
              considering. Link people and experiences as your plans grow.
            </p>
            <Link href="/opportunities/new">Save your first opportunity →</Link>
          </section>
        )}
      <div className="command-layout">
        <div className="command-tasks">
          {sections.map((section, index) => (
            <section
              key={section.query}
              className="command-section"
              aria-labelledby={`section-${section.query}`}
            >
              <div className="section-title">
                <h2 id={`section-${section.query}`}>{section.title}</h2>
                <span className="count-badge">{groups[index].count}</span>
              </div>
              <p className="muted">{section.description}</p>
              {groups[index].tasks.length ? (
                <ul className="task-list" role="list">
                  {groups[index].tasks.map((task) => (
                    <TaskRow key={task.id} task={task} day={day} />
                  ))}
                </ul>
              ) : (
                <p className="dashboard-empty">{section.empty}</p>
              )}
              <Link
                className="section-link"
                href={`/tasks?bucket=${section.query}`}
              >
                View all {section.title.toLowerCase()} tasks →
              </Link>
              {groups[index].count > 6 && (
                <p className="muted">
                  Showing 6 of {groups[index].count}, earliest dates first.
                </p>
              )}
            </section>
          ))}
        </div>
        <aside className="command-aside" aria-label="Dates and reminders">
          <section className="command-section" aria-labelledby="upcoming-title">
            <h2 id="upcoming-title">Upcoming</h2>
            <p className="muted">
              The next six dates from your tasks and plans, including today’s
              milestones and deadlines.
            </p>
            <ul className="upcoming-list" role="list">
              {upcoming.map((event) => (
                <li key={event.id}>
                  <span className="task-meta">
                    <time dateTime={event.date}>{event.date}</time> ·{" "}
                    {event.kind}
                  </span>
                  <Link href={event.href}>{event.label}</Link>
                </li>
              ))}
            </ul>
            {!upcoming.length && (
              <p className="dashboard-empty">
                No upcoming dates. Add a date to a task or plan when you’re
                ready.
              </p>
            )}
            <Link className="section-link" href="/calendar">
              Open calendar →
            </Link>
          </section>
          <section
            className="command-section"
            aria-labelledby="reminders-title"
          >
            <div className="section-title">
              <h2 id="reminders-title">Due reminders</h2>
              <span className="count-badge">{reminders.count ?? 0}</span>
            </div>
            <ul className="upcoming-list" role="list">
              {reminders.data.map((item) => (
                <li key={item.id}>
                  <span className="task-meta">
                    <time dateTime={item.remind_on}>{item.remind_on}</time>
                  </span>
                  <Link href={`/reminders/${item.id}`}>{item.title}</Link>
                </li>
              ))}
            </ul>
            {!reminders.data.length && (
              <p className="dashboard-empty">No reminders due.</p>
            )}
            <p className="muted">
              Checked when you visit.{" "}
              {reminders.count! > 5 ? `Showing 5 of ${reminders.count}.` : ""}
            </p>
            <Link className="section-link" href="/reminders">
              View reminders →
            </Link>
          </section>
          <Link className="section-link" href="/opportunities?status=active">
            View active opportunities →
          </Link>
        </aside>
      </div>
      <p className="muted">
        Dates use America/New_York. Changes update the same task across your
        workspace.
      </p>
    </>
  );
}
