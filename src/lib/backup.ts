import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { recordTables } from "./dataset";
import { readAll } from "./export";
export async function recordBackup(client: SupabaseClient) {
  const entries = await Promise.all(
    recordTables.map(async (table) => [table, await readAll(client, table)]),
  );
  return {
    format: "fieldnotes",
    version: 2,
    exported_at: new Date().toISOString(),
    files_included: false,
    tables: Object.fromEntries(entries),
  };
}
