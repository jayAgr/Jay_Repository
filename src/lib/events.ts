import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readAll } from "./export";
export type Event = {
  id: string;
  date: string;
  label: string;
  href: string;
  kind: string;
};

export async function readEvents(client: SupabaseClient): Promise<Event[]> {
  const specs = [
    ["tasks", "due_date", "title", "/tasks", "Task"],
    ["opportunities", "deadline", "name", "/opportunities", "Deadline"],
    ["milestones", "target_date", "name", "/milestones", "Milestone"],
    ["applications", "deadline", "name", "/applications", "Application"],
    ["study_sessions", "study_date", "name", "/study-sessions", "Study"],
    ["mcat_plans", "target_date", "name", "/mcat-plans", "MCAT"],
    ["reminders", "remind_on", "title", "/reminders", "Reminder"],
  ];
  const groups = await Promise.all(
    specs.map(async ([table, date, label, path, kind]) => {
      const rows = await readAll(client, table);
      return rows
        .filter(
          (row) =>
            row[date] &&
            !row.archived_at &&
            !["done", "completed", "canceled", "dismissed"].includes(
              String(row.state),
            ) &&
            ![
              "completed",
              "declined",
              "no_longer_pursuing",
              "rejected",
              "withdrawn",
            ].includes(String(row.status)),
        )
        .map((row) => ({
          id: `${table}-${row.id}`,
          date: String(row[date]),
          label: String(row[label]),
          href: `${path}/${row.id}`,
          kind,
        }));
    }),
  );
  return groups
    .flat()
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label),
    );
}
