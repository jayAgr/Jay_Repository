import { requireUser } from "@/lib/auth";
import { readAll } from "@/lib/export";
export default async function AnalyticsPage() {
  const { supabase } = await requireUser();
  const [experiences, hours, courses, sessions, tasks] = await Promise.all(
    ["experiences", "hour_entries", "courses", "study_sessions", "tasks"].map(
      (table) => readAll(supabase, table),
    ),
  );
  const totals = ["research", "clinical", "service", "personal_interest"].map(
    (kind) => {
      const ids = new Set(
        experiences.filter((row) => row.kind === kind).map((row) => row.id),
      );
      return {
        kind: kind.replaceAll("_", " "),
        count: ids.size,
        hours:
          hours
            .filter((row) => ids.has(row.experience_id))
            .reduce((sum, row) => sum + Number(row.minutes), 0) / 60,
      };
    },
  );
  const earned = courses
    .filter((row) => row.status === "completed")
    .reduce((sum, row) => sum + Number(row.credits), 0);
  const studied = sessions
    .filter((row) => row.state === "completed")
    .reduce((sum, row) => sum + Number(row.minutes), 0);
  return (
    <>
      <h1>Your activity, in perspective</h1>
      <p>
        Totals reflect your manually entered records. They are not verified
        transcripts or application reports.
      </p>
      <div className="table-scroll">
        <table>
          <caption>Experience hours by category</caption>
          <thead>
            <tr>
              <th scope="col">Category</th>
              <th scope="col">Experiences</th>
              <th scope="col">Hours</th>
            </tr>
          </thead>
          <tbody>
            {totals.map((row) => (
              <tr key={row.kind}>
                <th scope="row">{row.kind}</th>
                <td>{row.count}</td>
                <td>{row.hours.toFixed(2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="record-grid">
        <section className="record-card">
          <h2>{earned} credits</h2>
          <p>Marked completed</p>
        </section>
        <section className="record-card">
          <h2>{(studied / 60).toFixed(1)} hours</h2>
          <p>Completed MCAT study sessions</p>
        </section>
        <section className="record-card">
          <h2>{tasks.filter((row) => row.state === "done").length} tasks</h2>
          <p>Marked done</p>
        </section>
      </div>
    </>
  );
}
