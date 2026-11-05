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
