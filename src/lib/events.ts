import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { readAll } from "./export";
export type Event = {
  id: string;
  date: string;
  label: string;
  href: string;
  kind: string;
};

export async function readEvents(client: SupabaseClient): Promise<Event[]> {
  const specs = [
    ["tasks", "due_date", "title", "/tasks", "Task"],
    ["opportunities", "deadline", "name", "/opportunities", "Deadline"],
    ["milestones", "target_date", "name", "/milestones", "Milestone"],
    ["applications", "deadline", "name", "/applications", "Application"],
    ["study_sessions", "study_date", "name", "/study-sessions", "Study"],
    ["mcat_plans", "target_date", "name", "/mcat-plans", "MCAT"],
    ["reminders", "remind_on", "title", "/reminders", "Reminder"],
  ];
  const groups = await Promise.all(
    specs.map(async ([table, date, label, path, kind]) => {
      const rows = await readAll(client, table);
      return rows
        .filter(
          (row) =>
            row[date] &&
            !row.archived_at &&
            !["done", "completed", "canceled", "dismissed"].includes(
              String(row.state),
            ) &&
            ![
              "completed",
              "declined",
              "no_longer_pursuing",
              "rejected",
              "withdrawn",
            ].includes(String(row.status)),
        )
        .map((row) => ({
          id: `${table}-${row.id}`,
          date: String(row[date]),
          label: String(row[label]),
          href: `${path}/${row.id}`,
          kind,
        }));
    }),
  );
  return groups
    .flat()
    .sort(
      (a, b) => a.date.localeCompare(b.date) || a.label.localeCompare(b.label),
    );
}
export function icsText(value: string) {
  return value
    .replaceAll("\\", "\\\\")
    .replaceAll("\r", "")
    .replaceAll("\n", "\\n")
    .replaceAll(",", "\\,")
    .replaceAll(";", "\\;");
}
export function calendarFile(events: Event[]) {
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Fieldnotes//Personal planning//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
  ];
  for (const event of events) {
    const end = new Date(`${event.date}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + 1);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}@fieldnotes.local`,
      `DTSTAMP:${new Date()
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}Z/, "Z")}`,
      `DTSTART;VALUE=DATE:${event.date.replaceAll("-", "")}`,
      `DTEND;VALUE=DATE:${end.toISOString().slice(0, 10).replaceAll("-", "")}`,
      `SUMMARY:${icsText(event.label)}`,
      `CATEGORIES:${event.kind}`,
      "END:VEVENT",
    );
  }
  lines.push("END:VCALENDAR");
  // RFC 5545 folding, counted in UTF-8 bytes so Unicode titles remain valid.
  return (
    lines
      .map((line) => {
        let out = "",
          length = 0;
        for (const character of line) {
          const bytes = Buffer.byteLength(character);
          if (length + bytes > 73) {
            out += "\r\n ";
            length = 1;
          }
          out += character;
          length += bytes;
        }
        return out;
      })
      .join("\r\n") + "\r\n"
  );
}
