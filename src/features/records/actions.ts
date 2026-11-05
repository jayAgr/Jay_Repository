"use server";

import type { SupabaseClient } from "@supabase/supabase-js";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";

import { definitionFor } from "./config";
import { parseRecord, uuidPattern } from "./validation";

export async function saveRecord(
  resource: string,
  id: string | null,
  _previous: { error: string },
  form: FormData,
): Promise<{ error: string }> {
  const { supabase } = await requireUser();
  const def = definitionFor(resource);
  // Dynamic forms use the runtime whitelist/validator; individual features retain generated types.
  const db: SupabaseClient = supabase;
  if (id && !uuidPattern.test(id)) return { error: "Invalid record." };
  let values;
  try {
    values = parseRecord(def, form);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Check the form.",
    };
  }
  if (resource === "tasks") {
    let previousCompletion: string | null = null;
    if (id) {
      const { data, error } = await supabase
        .from("tasks")
        .select("completed_at")
        .eq("id", id)
        .single();
      if (error) return { error: "Unable to find your task." };
      previousCompletion = data.completed_at;
    }
    values.completed_at =
      values.state === "done"
        ? (previousCompletion ?? new Date().toISOString())
        : null;
  }
  // Only whitelisted fields reach the database; owner_id always comes from auth.uid().
  const payload = values;
  const result = id
    ? await db
        .from(def.table)
        .update(payload)
        .eq("id", id)
        .select("id")
        .single()
    : await db.from(def.table).insert(payload).select("id").single();
  if (result.error)
    return { error: "Could not save. Check linked records and try again." };
  revalidatePath("/", "layout");
  redirect(`/${resource}/${result.data.id}`);
}

export async function archiveRecord(
  resource: string,
  id: string,
  archived: boolean,
) {
  const { supabase } = await requireUser();
  const def = definitionFor(resource);
  // Dynamic forms use the runtime whitelist/validator; individual features retain generated types.
  const db: SupabaseClient = supabase;
  if (!def.archive || !uuidPattern.test(id))
    throw new Error("Invalid archive request.");
  const { error } = await db
    .from(def.table)
    .update({ archived_at: archived ? new Date().toISOString() : null })
    .eq("id", id)
    .select("id")
    .single();
  if (error) throw new Error("Unable to update archive status.");
  revalidatePath("/", "layout");
  redirect(`/${resource}`);
}
