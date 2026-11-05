"use server";
import type { SupabaseClient } from "@supabase/supabase-js";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { relations } from "./relations";
import { uuidPattern } from "./validation";

export async function changeRelationship(
  index: number,
  id: string,
  remove: boolean,
  form: FormData,
) {
  const { supabase } = await requireUser();
  const relation = relations[index];
  const related = String(form.get("related_id") ?? "");
  if (!relation || !uuidPattern.test(id) || !uuidPattern.test(related))
    throw new Error("Invalid relationship.");
  const db: SupabaseClient = supabase;
  const values: Record<string, string | number | null> = {
    [relation.leftColumn]: id,
    [relation.rightColumn]: related,
  };
  const result = remove
    ? await db
        .from(relation.table)
        .delete()
        .eq(relation.leftColumn, id)
        .eq(relation.rightColumn, related)
    : await db.from(relation.table).insert(values);
  if (result.error)
    throw new Error(
      "Unable to change relationship. Check that both records are yours and not already linked.",
    );
  revalidatePath("/", "layout");
}
