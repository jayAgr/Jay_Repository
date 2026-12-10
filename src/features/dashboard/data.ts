import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import type { Event } from "@/lib/events";

const fields = "id,title,state,due_date,priority,updated_at";
export async function readDashboard(db: SupabaseClient<Database>, day: string) {
  const base = () =>
    db.from("tasks").select(fields, { count: "exact" }).is("archived_at", null);
  const order = <T extends ReturnType<typeof base>>(query: T) =>
    query
      .order("due_date", { nullsFirst: false })
      .order("title")
      .order("id")
      .limit(6);
  const groups = await Promise.all([
    order(base().eq("state", "to_do").lt("due_date", day)),
    order(base().eq("state", "to_do").eq("due_date", day)),
    order(base().eq("state", "to_do").is("due_date", null)),
    order(base().eq("state", "waiting")),
  ]);
  if (groups.some((group) => group.error))
    throw new Error("Unable to load your tasks.");
  return groups.map((group) => ({
    tasks: group.data ?? [],
    count: group.count ?? 0,
  }));
}

export async function readUpcoming(
  db: SupabaseClient<Database>,
  day: string,
): Promise<Event[]> {
  // Fetch at most six of each source. The global first six must be in this union.
  const results = await Promise.all([
    db
      .from("tasks")
      .select("id,title,due_date")
      .is("archived_at", null)
      .in("state", ["to_do", "waiting"])
      .gt("due_date", day)
      .order("due_date")
      .order("id")
      .limit(6),
    db
      .from("opportunities")
      .select("id,name,deadline")
      .is("archived_at", null)
      .not("status", "in", "(completed,declined,no_longer_pursuing)")
      .gte("deadline", day)
      .order("deadline")
      .order("id")
      .limit(6),
    db
      .from("milestones")
      .select("id,name,target_date")
      .neq("state", "done")
      .gte("target_date", day)
      .order("target_date")
      .order("id")
      .limit(6),
    db
      .from("applications")
      .select("id,name,deadline")
      .is("archived_at", null)
      .not("status", "in", "(rejected,withdrawn)")
      .gte("deadline", day)
      .order("deadline")
      .order("id")
      .limit(6),
    db
      .from("study_sessions")
      .select("id,name,study_date")
      .eq("state", "planned")
      .gte("study_date", day)
      .order("study_date")
      .order("id")
      .limit(6),
    db
      .from("mcat_plans")
      .select("id,name,target_date")
      .gte("target_date", day)
      .order("target_date")
      .order("id")
      .limit(6),
  ]);
  if (results.some((result) => result.error))
    throw new Error("Unable to load upcoming dates.");
  const [tasks, opportunities, milestones, applications, sessions, plans] =
    results;
  const event = (
    id: string,
    date: string | null,
    label: string,
    path: string,
    kind: string,
  ): Event => ({
    id: `${path}-${id}`,
    date: date!,
    label,
    href: `/${path}/${id}`,
    kind,
  });
  return [
    ...(tasks.data ?? []).map((row) =>
      event(row.id, row.due_date, row.title, "tasks", "Task"),
    ),
    ...(opportunities.data ?? []).map((row) =>
      event(row.id, row.deadline, row.name, "opportunities", "Opportunity"),
    ),
    ...(milestones.data ?? []).map((row) =>
      event(row.id, row.target_date, row.name, "milestones", "Milestone"),
    ),
    ...(applications.data ?? []).map((row) =>
      event(row.id, row.deadline, row.name, "applications", "Application"),
    ),
    ...(sessions.data ?? []).map((row) =>
      event(row.id, row.study_date, row.name, "study-sessions", "Study"),
    ),
    ...(plans.data ?? []).map((row) =>
      event(row.id, row.target_date, row.name, "mcat-plans", "MCAT"),
    ),
  ]
    .sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id))
    .slice(0, 6);
}
