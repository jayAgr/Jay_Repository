import { requireUser } from "@/lib/auth";
import { readEvents } from "@/lib/events";
import { calendarFile } from "@/lib/calendar-format";
export async function GET() {
  const { supabase } = await requireUser();
  return new Response(calendarFile(await readEvents(supabase)), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="fieldnotes-calendar.ics"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
