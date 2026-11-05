import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/auth";
import { relations } from "./relations";
import { definitionFor } from "./config";
import type { RecordRow } from "./validation";

// Read-only backlinks: the task/contact remains one record wherever it is used.
export async function RecordContext({
  resource,
  id,
}: {
  resource: string;
  id: string;
}) {
  const { supabase } = await requireUser();
  const db: SupabaseClient = supabase;
  const joins = [
    ...relations,
    {
      table: "opportunity_tasks",
      left: "opportunities",
      leftColumn: "opportunity_id",
      right: "tasks",
      rightColumn: "task_id",
    },
    {
      table: "opportunity_contacts",
      left: "opportunities",
      leftColumn: "opportunity_id",
      right: "contacts",
      rightColumn: "contact_id",
    },
  ].filter((relation) => relation.right === resource);
  const groups: { title: string; resource: string; rows: RecordRow[] }[] = [];
  for (const relation of joins) {
    const links = await db
      .from(relation.table)
      .select("*")
      .eq(relation.rightColumn, id)
      .limit(1000);
    if (links.error) throw new Error("Unable to load record connections.");
    const ids = links.data!.map((row) => String(row[relation.leftColumn]));
    if (!ids.length) continue;
    const def = definitionFor(relation.left);
    const result = await db
      .from(def.table)
      .select("*")
      .in("id", ids)
      .limit(1000);
    if (result.error) throw new Error("Unable to load record connections.");
    groups.push({
      title: def.title,
      resource: relation.left,
      rows: result.data as RecordRow[],
    });
  }
  const references: Record<string, [string, string][]> = {
    contacts: [
      ["experiences", "contact_id"],
      ["projects", "contact_id"],
      ["applications", "contact_id"],
    ],
    opportunities: [["experiences", "opportunity_id"]],
    experiences: [["hours", "experience_id"]],
    projects: [["milestones", "project_id"]],
    "mcat-plans": [["study-sessions", "plan_id"]],
    tasks: [["reminders", "task_id"]],
  };
  for (const [related, column] of references[resource] ?? []) {
    const def = definitionFor(related);
    const result = await db
      .from(def.table)
      .select("*")
      .eq(column, id)
      .order("created_at", { ascending: false })
      .limit(100);
    if (result.error) throw new Error("Unable to load record connections.");
    if (result.data!.length)
      groups.push({
        title: def.title,
        resource: related,
        rows: result.data as RecordRow[],
      });
  }
  if (!groups.length) return null;
  return (
    <section className="related-records">
      <h2>Connected records</h2>
      <p className="muted">
        Links use the same underlying records. Recent child records show up to
        100 entries.
      </p>
      {groups.map((group) => (
        <section key={group.resource}>
          <h3>{group.title}</h3>
          <ul>
            {group.rows.map((row) => (
              <li key={row.id}>
                <Link href={`/${group.resource}/${row.id}`}>
                  {String(row[definitionFor(group.resource).label])}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </section>
  );
}
