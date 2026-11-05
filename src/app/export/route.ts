import { csvCell } from "@/lib/csv";
import { requireUser } from "@/lib/auth";
import { recordBackup } from "@/lib/backup";
export async function GET(request: Request) {
  const { supabase } = await requireUser();
  const backup = await recordBackup(supabase);
  const headers = {
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (new URL(request.url).searchParams.get("format") === "csv") {
    const fields = [
      "name",
      "category",
      "status",
      "deadline",
      "area_of_interest",
      "source_url",
      "notes",
    ];
    const rows = backup.tables.opportunities as Record<string, unknown>[];
    return new Response(
      [
        fields.map(csvCell).join(","),
        ...rows.map((row) =>
          fields.map((field) => csvCell(row[field])).join(","),
        ),
      ].join("\r\n"),
      {
        headers: {
          ...headers,
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="opportunities.csv"',
        },
      },
    );
  }
  return Response.json(backup, {
    headers: {
      ...headers,
      "Content-Disposition": 'attachment; filename="fieldnotes-records.json"',
    },
  });
}
