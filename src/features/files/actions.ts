"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { uuidPattern } from "@/features/records/validation";

const sources = {
  opportunities: "opportunity_id",
  experiences: "experience_id",
  projects: "project_id",
  tasks: "task_id",
  applications: "application_id",
} as const;
const extensions: Record<string, string> = {
  "application/pdf": "pdf",
  "text/plain": "txt",
  "image/png": "png",
  "image/jpeg": "jpg",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    "docx",
};

export async function uploadFile(_state: { error: string }, form: FormData) {
  const { user, supabase } = await requireUser();
  const file = form.get("file");
  const source = String(form.get("source") ?? "");
  const related = String(form.get("related_id") ?? "");
  if (
    !(file instanceof File) ||
    !file.size ||
    file.size > 10 * 1024 * 1024 ||
    file.name.length > 200
  )
    return {
      error:
        "Choose a file between 1 byte and 10 MiB, with a name under 200 characters.",
    };
  const extension = extensions[file.type];
  if (!extension) return { error: "Use PDF, plain text, PNG, JPEG or DOCX." };
  if (source && (!Object.hasOwn(sources, source) || !uuidPattern.test(related)))
    return { error: "Choose one of your related records." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const signature = Buffer.from(bytes.subarray(0, 8));
  if (
    (extension === "pdf" && !signature.toString().startsWith("%PDF-")) ||
    (extension === "png" && signature.toString("hex") !== "89504e470d0a1a0a") ||
    (extension === "jpg" &&
      !(bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255)) ||
    (extension === "docx" && !(bytes[0] === 80 && bytes[1] === 75))
  )
    return { error: "The file contents do not match its type." };
  const id = crypto.randomUUID();
  const path = `${user.id}/${id}.${extension}`;
  const uploaded = await supabase.storage
    .from("personal-documents")
    .upload(path, bytes, { contentType: file.type, upsert: false });
  if (uploaded.error)
    return { error: "Upload failed. Check that local storage is running." };
  const relation = source
    ? { [sources[source as keyof typeof sources]]: related }
    : {};
  const { error } = await supabase.from("attachments").insert({
    id,
    name: file.name,
    object_path: path,
    mime_type: file.type,
    size_bytes: file.size,
    ...relation,
  });
  if (error) {
    await supabase.storage.from("personal-documents").remove([path]);
    return {
      error: "Could not save the file link. Choose one of your records.",
    };
  }
  revalidatePath("/files");
  return { error: "File uploaded privately." };
}

export async function deleteFile(id: string, form: FormData) {
  const { supabase } = await requireUser();
  if (!uuidPattern.test(id) || form.get("confirm") !== "yes")
    throw new Error("Confirm permanent deletion first.");
  const { data, error } = await supabase
    .from("attachments")
    .select("object_path")
    .eq("id", id)
    .single();
  if (error || !data) throw new Error("File unavailable.");
  const removed = await supabase.storage
    .from("personal-documents")
    .remove([data.object_path]);
  if (removed.error) throw new Error("Unable to remove file.");
  const result = await supabase.from("attachments").delete().eq("id", id);
  if (result.error)
    throw new Error("Unable to remove metadata. Retry to finish cleanup.");
  revalidatePath("/files");
}
