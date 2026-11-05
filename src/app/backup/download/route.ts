import { zipSync, strToU8 } from "fflate";
import { requireUser } from "@/lib/auth";
import { readAll } from "@/lib/export";
import { recordBackup } from "@/lib/backup";
export async function GET() {
  const { supabase } = await requireUser();
  const files = await readAll(supabase, "attachments");
  if (
    files.length > 100 ||
    files.reduce((sum, file) => sum + Number(file.size_bytes), 0) >
      50 * 1024 * 1024
  )
    return new Response(
      "This export is limited to 100 files / 50 MiB. Download records and files separately.",
      { status: 413, headers: { "Cache-Control": "private, no-store" } },
    );
  const backup = await recordBackup(supabase);
  const entries: Record<string, Uint8Array> = {
    "records.json": strToU8(JSON.stringify(backup, null, 2)),
    "file-manifest.json": strToU8(JSON.stringify(files, null, 2)),
  };
  for (const file of files) {
    const { data, error } = await supabase.storage
      .from("personal-documents")
      .download(String(file.object_path));
    if (error)
      return new Response("Unable to retrieve every file. Export aborted.", {
        status: 502,
        headers: { "Cache-Control": "private, no-store" },
      });
    entries[`files/${file.id}`] = new Uint8Array(await data.arrayBuffer());
  }
  return new Response(Buffer.from(zipSync(entries)), {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="fieldnotes-backup.zip"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
