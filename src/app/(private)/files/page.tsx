import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { UploadForm } from "@/features/files/upload-form";
import { deleteFile } from "@/features/files/actions";
import { definitionFor } from "@/features/records/config";
import { readAll } from "@/lib/export";
export default async function FilesPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const { supabase } = await requireUser();
  const page = Math.max(
    0,
    Math.min(100000, Number.parseInt((await searchParams).page ?? "0") || 0),
  );
  const { data, error, count } = await supabase
    .from("attachments")
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false })
    .range(page * 50, page * 50 + 49);
  if (error) throw new Error("Unable to load files.");
  const choices: Record<string, { id: string; label: string }[]> = {};
  for (const resource of [
    "opportunities",
    "experiences",
    "projects",
    "tasks",
    "applications",
  ]) {
    const def = definitionFor(resource);
    choices[resource] = (await readAll(supabase, def.table)).map((row) => ({
      id: String(row.id),
      label: String(row[def.label]),
    }));
  }
  return (
    <>
      <h1>Private files</h1>
      <UploadForm choices={choices} />
      <h2>Your documents</h2>
      <p className="muted">
        {count} files · page {page + 1}
      </p>
      <div className="record-grid">
        {data.map((file) => (
          <article className="record-card" key={file.id}>
            <h3>{file.name}</h3>
            <p>
              {Math.ceil(file.size_bytes / 1024)} KiB · {file.mime_type}
            </p>
            <a className="button secondary" href={`/files/${file.id}/download`}>
              Download {file.name}
            </a>
            <details>
              <summary>Remove file</summary>
              <form action={deleteFile.bind(null, file.id)}>
                <label>
                  <input type="checkbox" name="confirm" value="yes" required />{" "}
                  Permanently delete this file
                </label>
                <button className="text-button">Delete file</button>
              </form>
            </details>
          </article>
        ))}
      </div>
      {!data.length && <p>No files yet.</p>}
      <nav className="pagination" aria-label="File pages">
        {page > 0 && <Link href={`?page=${page - 1}`}>Previous</Link>}
        {(page + 1) * 50 < (count ?? 0) && (
          <Link href={`?page=${page + 1}`}>Next</Link>
        )}
      </nav>
    </>
  );
}
