"use server";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
export async function restoreRecords(
  _state: { message: string },
  form: FormData,
) {
  const { supabase } = await requireUser();
  const file = form.get("backup");
  if (
    form.get("confirm") !== "yes" ||
    !(file instanceof File) ||
    !file.size ||
    file.size > 10 * 1024 * 1024
  )
    return {
      message:
        "Choose a records JSON file up to 10 MiB and confirm the restore.",
    };
  let payload;
  try {
    payload = JSON.parse(await file.text());
  } catch {
    return { message: "This is not valid JSON." };
  }
  const { data, error } = await supabase.rpc("restore_records", { payload });
  if (error)
    return {
      message:
        "Restore failed. Use a version 2 records export and an empty workspace. No records were imported.",
    };
  revalidatePath("/", "layout");
  return {
    message: `Restored ${data} records. File binaries are restored separately.`,
  };
}
