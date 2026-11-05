import type { Definition } from "./config";

export type RecordRow = { id: string; [key: string]: string | number | null };
export const uuidPattern =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export function validDate(value: string) {
  const time = Date.parse(value);
  return (
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(time) &&
    new Date(time).toISOString().slice(0, 10) === value
  );
}
export function parseRecord(def: Definition, form: FormData) {
  const values: Record<string, string | number | null> = {};
  for (const field of def.fields) {
    const raw = form.get(field.name);
    const value = typeof raw === "string" ? raw.trim() : "";
    if (field.required && !value)
      throw new Error(`${field.label} is required.`);
    if (!value) {
      values[field.name] = null;
      continue;
    }
    if (
      value.length >
      (field.kind === "textarea" ? 10000 : field.kind === "url" ? 2048 : 200)
    )
      throw new Error(`${field.label} is too long.`);
    if (field.options && !field.options.includes(value))
      throw new Error(`Choose a valid ${field.label.toLowerCase()}.`);
    if (field.reference && !uuidPattern.test(value))
      throw new Error(`Choose a valid ${field.label.toLowerCase()}.`);
    if (field.kind === "date" && !validDate(value))
      throw new Error(`${field.label} must be a valid date.`);
    if (field.kind === "datetime-local" && Number.isNaN(Date.parse(value)))
      throw new Error(`${field.label} must be a valid time.`);
    if (field.kind === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
      throw new Error("Enter a valid email address.");
    if (field.kind === "url") {
      let url: URL;
      try {
        url = new URL(value);
      } catch {
        throw new Error("Enter a complete URL.");
      }
      if (!["https:", "http:"].includes(url.protocol))
        throw new Error("Use an http or https link.");
    }
    if (field.kind === "number") {
      const number = Number(value);
      if (
        !Number.isFinite(number) ||
        number < (field.min ?? 0) ||
        number > (field.max ?? 100000)
      )
        throw new Error(`${field.label} is outside the allowed range.`);
      values[field.name] = number;
    } else values[field.name] = value;
  }
  if (
    values.end_date &&
    values.start_date &&
    values.end_date < values.start_date
  )
    throw new Error("End date must follow start date.");
  for (const name of ["minutes", "goal_score"]) {
    if (values[name] != null && !Number.isInteger(values[name]))
      throw new Error(
        `${name === "minutes" ? "Minutes" : "Goal score"} must be a whole number.`,
      );
  }
  return values;
}
