import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

// Paginate exports so the API's 1,000-row limit cannot silently truncate a backup.
export async function readAll(client: SupabaseClient, table: string) {
  const rows: Record<string, unknown>[] = [];
  for (let offset = 0; ; offset += 1000) {
    const { data, error } = await client
      .from(table)
      .select("*")
      .order("id")
      .range(offset, offset + 999);
    if (error) throw new Error("Unable to export your data.");
    rows.push(...data);
    if (data.length < 1000) return rows;
  }
}
