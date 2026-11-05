import { requireUser } from "@/lib/auth";
import { readAll } from "@/lib/export";

export async function GET() {
  const { supabase } = await requireUser();
  const tables = [
    "opportunities",
    "tasks",
    "contacts",
    "opportunity_tasks",
    "opportunity_contacts",
    "task_contacts",
    "experiences",
    "hour_entries",
    "projects",
    "milestones",
    "courses",
    "degree_requirements",
    "mcat_plans",
    "study_sessions",
    "applications",
    "reminders",
    "experience_tasks",
    "project_tasks",
    "milestone_tasks",
    "requirement_tasks",
    "application_tasks",
    "study_plan_tasks",
    "requirement_courses",
  ];
  const entries = await Promise.all(
    tables.map(async (table) => [table, await readAll(supabase, table)]),
  );
  return Response.json(
    {
      format: "fieldnotes",
      version: 1,
      exported_at: new Date().toISOString(),
      tables: Object.fromEntries(entries),
    },
    {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": 'attachment; filename="fieldnotes-export.json"',
        "X-Content-Type-Options": "nosniff",
      },
    },
  );
}
