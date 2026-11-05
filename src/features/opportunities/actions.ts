"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { uuidPattern } from "@/features/records/validation";

export async function changeLink(
  opportunityId: string,
  relation: "task" | "contact",
  remove: boolean,
  form: FormData,
) {
  const { supabase } = await requireUser();
  const related = String(form.get("related_id") ?? "");
  if (
    !uuidPattern.test(opportunityId) ||
    !uuidPattern.test(related) ||
    !["task", "contact"].includes(relation)
  )
    throw new Error("Invalid relationship.");
  const result =
    relation === "task"
      ? remove
        ? await supabase
            .from("opportunity_tasks")
            .delete()
            .eq("opportunity_id", opportunityId)
            .eq("task_id", related)
        : await supabase
            .from("opportunity_tasks")
            .insert({ opportunity_id: opportunityId, task_id: related })
      : remove
        ? await supabase
            .from("opportunity_contacts")
            .delete()
            .eq("opportunity_id", opportunityId)
            .eq("contact_id", related)
        : await supabase
            .from("opportunity_contacts")
            .insert({ opportunity_id: opportunityId, contact_id: related });
  if (result.error)
    throw new Error(
      "Unable to change link. Choose one of your records that is not already linked.",
    );
  revalidatePath("/", "layout");
}
