"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { parseQuickUpdate } from "./quick-update";

export async function updateTask(
  _previous: { error: string; message: string },
  form: FormData,
) {
  const { supabase } = await requireUser();
  let input;
  try {
    input = parseQuickUpdate(form);
  } catch (error) {
    return {
      error: error instanceof Error ? error.message : "Check the task action.",
      message: "",
    };
  }
  const patch =
    input.intent === "complete"
      ? { state: "done", completed_at: new Date().toISOString() }
      : { due_date: input.due_date };
  // RLS scopes the mutation. Compare the version to avoid overwriting another tab.
  const { data, error } = await supabase
    .from("tasks")
    .update(patch)
    .eq("id", input.id)
    .eq("updated_at", input.version)
    .is("archived_at", null)
    .in("state", ["to_do", "waiting"])
    .select("id")
    .maybeSingle();
  if (error || !data)
    return {
      error:
        "Could not update this task. It may have changed. Refresh and try again.",
      message: "",
    };
  revalidatePath("/", "layout");
  return {
    error: "",
    message: input.intent === "complete" ? "Task completed." : "Date updated.",
  };
}
