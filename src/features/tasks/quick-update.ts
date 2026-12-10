import { validDate, uuidPattern } from "../records/validation.ts";

// Narrow patch: quick controls cannot overwrite the title, links, or owner.
export function parseQuickUpdate(form: FormData) {
  const id = form.get("id");
  const version = form.get("version");
  if (
    typeof id !== "string" ||
    !uuidPattern.test(id) ||
    typeof version !== "string" ||
    !Number.isFinite(Date.parse(version))
  ) {
    throw new Error(
      "This task could not be identified. Refresh and try again.",
    );
  }
  const intent = form.get("intent");
  if (intent === "complete") return { id, version, intent } as const;
  if (intent !== "reschedule") throw new Error("Choose a valid task action.");
  const date = form.get("due_date");
  if (typeof date !== "string" || (date !== "" && !validDate(date))) {
    throw new Error("Choose a valid date or clear it to remove the date.");
  }
  return { id, version, intent, due_date: date || null } as const;
}
