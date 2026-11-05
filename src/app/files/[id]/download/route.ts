import { requireUser } from "@/lib/auth";
import { uuidPattern } from "@/features/records/validation";
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { supabase } = await requireUser();
  const { id } = await params;
  if (!uuidPattern.test(id)) return new Response("Not found", { status: 404 });
  const { data, error } = await supabase
    .from("attachments")
    .select("object_path,name")
    .eq("id", id)
    .single();
  if (error || !data)
    return new Response("Not found", {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  const file = await supabase.storage
    .from("personal-documents")
    .download(data.object_path);
  if (file.error)
    return new Response("File unavailable", {
      status: 404,
      headers: { "Cache-Control": "private, no-store" },
    });
  return new Response(file.data, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(data.name).replaceAll("'", "%27")}`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "sandbox",
    },
  });
}
