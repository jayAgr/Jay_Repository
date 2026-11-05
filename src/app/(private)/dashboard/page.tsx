import { prioritizeActions } from "@/lib/priorities";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { today } from "@/lib/dates";

export default async function DashboardPage() {
  const { user, supabase } = await requireUser();
  const [tasks, opportunities, reminders] = await Promise.all([
    supabase
      .from("tasks")
      .select("id,title,state,due_date,priority")
      .is("archived_at", null)
      .in("state", ["to_do", "waiting"])
      .order("due_date", { nullsFirst: false })
      .limit(1000),
    supabase
      .from("opportunities")
      .select("id,name,status,deadline")
      .is("archived_at", null)
      .limit(1000),
    supabase
      .from("reminders")
      .select("id,title,remind_on")
      .eq("state", "pending")
      .lte("remind_on", today())
      .order("remind_on")
      .limit(1000),
  ]);
  if (tasks.error || opportunities.error || reminders.error)
    throw new Error("Unable to load dashboard.");
  const day = today();
  const attention = prioritizeActions(tasks.data, day);
  const waiting = tasks.data.filter((task) => task.state === "waiting");
  const active = opportunities.data.filter((item) => item.status === "active");
  const deadlines = opportunities.data
    .filter(
      (item) =>
        item.deadline &&
        !["completed", "declined", "no_longer_pursuing"].includes(item.status),
    )
    .sort((a, b) => a.deadline!.localeCompare(b.deadline!));
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Your workspace</h1>
          <p>Signed in as {user.email}</p>
        </div>
        <Link className="button" href="/opportunities/new">
          Add opportunity
        </Link>
      </div>
      <p className="muted">
        Due dates first, then manual priority; undated actions follow. No AI.
        Dates use America/New_York. Up to 1,000 current records per section.
      </p>
      <section className="record-card">
        <h2>Reminders · {reminders.data!.length}</h2>
        <ul>
          {reminders.data!.map((item) => (
            <li key={item.id}>
              <Link href={`/reminders/${item.id}`}>{item.title}</Link> ·{" "}
              {item.remind_on}
            </li>
          ))}
        </ul>
        {!reminders.data!.length && <p>No due reminders.</p>}
        <p className="muted">In-app only; checked when you visit.</p>
      </section>
      <div className="record-grid">
        <section className="record-card">
          <h2>Needs action · {attention.length}</h2>
          <p className="muted">Due today, overdue, or without a date.</p>
          <ul>
            {attention.map((task) => (
              <li key={task.id}>
                <Link href={`/tasks/${task.id}`}>{task.title}</Link>{" "}
                {task.due_date && <span>· {task.due_date}</span>}
              </li>
            ))}
          </ul>
          {!attention.length && (
            <p>You’re caught up on dated and unscheduled actions.</p>
          )}
        </section>
        <section className="record-card">
          <h2>Waiting · {waiting.length}</h2>
          <ul>
            {waiting.map((task) => (
              <li key={task.id}>
                <Link href={`/tasks/${task.id}`}>{task.title}</Link>
                {task.due_date && ` · Follow up ${task.due_date}`}
              </li>
            ))}
          </ul>
          {!waiting.length && <p>No waiting tasks.</p>}
        </section>
        <section className="record-card">
          <h2>Deadlines</h2>
          <ul>
            {deadlines.slice(0, 10).map((item) => (
              <li key={item.id}>
                <Link href={`/opportunities/${item.id}`}>{item.name}</Link> ·{" "}
                {item.deadline}
              </li>
            ))}
          </ul>
          {!deadlines.length && <p>No open deadlines.</p>}
        </section>
        <section className="record-card">
          <h2>Active opportunities · {active.length}</h2>
          <ul>
            {active.map((item) => (
              <li key={item.id}>
                <Link href={`/opportunities/${item.id}`}>{item.name}</Link>
              </li>
            ))}
          </ul>
          {!active.length && <p>No active opportunities yet.</p>}
        </section>
      </div>
      <p>
        <Link href="/export">Download a private JSON export</Link>
      </p>
    </>
  );
}
