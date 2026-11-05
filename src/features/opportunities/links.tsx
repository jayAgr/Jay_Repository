import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { changeLink } from "./actions";

export async function OpportunityLinks({ id }: { id: string }) {
  const { supabase } = await requireUser();
  const [tasks, contacts, taskLinks, contactLinks] = await Promise.all([
    supabase
      .from("tasks")
      .select("id,title,state,due_date")
      .is("archived_at", null)
      .order("due_date", { nullsFirst: false })
      .limit(1000),
    supabase.from("contacts").select("id,name").order("name").limit(1000),
    supabase
      .from("opportunity_tasks")
      .select("task_id")
      .eq("opportunity_id", id),
    supabase
      .from("opportunity_contacts")
      .select("contact_id")
      .eq("opportunity_id", id),
  ]);
  if ([tasks, contacts, taskLinks, contactLinks].some((result) => result.error))
    throw new Error("Unable to load relationships.");
  const linkedTasks = new Set(taskLinks.data!.map((link) => link.task_id));
  const linkedContacts = new Set(
    contactLinks.data!.map((link) => link.contact_id),
  );
  const next = tasks.data!.find(
    (task) => linkedTasks.has(task.id) && task.state === "to_do",
  );
  return (
    <section className="related-records">
      <h2>Next action</h2>
      <p>
        {next
          ? `${next.title}${next.due_date ? ` · ${next.due_date}` : ""}`
          : "No outstanding action. Create a task and link it below."}
      </p>
      {(["task", "contact"] as const).map((kind) => {
        const choices =
          kind === "task"
            ? tasks.data!.map((task) => ({ id: task.id, name: task.title }))
            : contacts.data!;
        const linked = kind === "task" ? linkedTasks : linkedContacts;
        return (
          <section key={kind}>
            <h2>Linked {kind}s</h2>
            <ul>
              {choices
                .filter((item) => linked.has(item.id))
                .map((item) => (
                  <li key={item.id}>
                    <Link href={`/${kind}s/${item.id}`}>{item.name}</Link>
                    <form action={changeLink.bind(null, id, kind, true)}>
                      <input type="hidden" name="related_id" value={item.id} />
                      <button className="text-button">Unlink {kind}</button>
                    </form>
                  </li>
                ))}
            </ul>
            <form
              action={changeLink.bind(null, id, kind, false)}
              className="filters"
            >
              <div className="field">
                <label htmlFor={`link-${kind}`}>Existing {kind}</label>
                <select id={`link-${kind}`} name="related_id" required>
                  <option value="">Choose a {kind}</option>
                  {choices
                    .filter((item) => !linked.has(item.id))
                    .map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.name}
                      </option>
                    ))}
                </select>
              </div>
              <button className="button secondary">Link {kind}</button>
              <Link href={`/${kind}s/new`}>Create {kind}</Link>
            </form>
          </section>
        );
      })}
    </section>
  );
}
