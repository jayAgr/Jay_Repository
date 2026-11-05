import type { Event } from "./events";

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
