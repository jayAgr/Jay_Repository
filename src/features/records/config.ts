import { planningDefinitions } from "@/features/planning/config";
import type { Database } from "@/lib/supabase/database.types";

export type Field = {
  name: string;
  label: string;
  kind?:
    | "text"
    | "textarea"
    | "select"
    | "date"
    | "number"
    | "email"
    | "url"
    | "datetime-local";
  required?: boolean;
  options?: readonly string[];
  reference?: string;
  min?: number;
  max?: number;
};
export type Definition = {
  table: keyof Database["public"]["Tables"];
  title: string;
  singular: string;
  label: string;
  description: string;
  fields: Field[];
  columns: string[];
  archive?: boolean;
};

export const definitions: Record<string, Definition> = {
  ...planningDefinitions,
  opportunities: {
    table: "opportunities",
    title: "Opportunities",
    singular: "opportunity",
    label: "name",
    archive: true,
    description:
      "Track possibilities, outcomes, and the next action that moves each one forward.",
    fields: [
      { name: "source_url", label: "Source / discovery link", kind: "url" },
      { name: "name", label: "Name", required: true },
      {
        name: "category",
        label: "Category",
        kind: "select",
        required: true,
        options: [
          "research",
          "clinical",
          "service",
          "networking",
          "project",
          "other",
        ],
      },
      { name: "area_of_interest", label: "Area of interest" },
      {
        name: "status",
        label: "Status",
        kind: "select",
        required: true,
        options: [
          "idea",
          "contacted",
          "waiting_for_response",
          "application_needed",
          "meeting_scheduled",
          "active",
          "completed",
          "declined",
          "no_longer_pursuing",
        ],
      },
      { name: "deadline", label: "Deadline", kind: "date" },
      { name: "notes", label: "Notes", kind: "textarea" },
    ],
    columns: ["category", "status", "deadline"],
  },
  tasks: {
    table: "tasks",
    title: "Tasks",
    singular: "task",
    label: "title",
    archive: true,
    description:
      "One shared action list. Tasks can stand alone or connect to your opportunities and plans.",
    fields: [
      {
        name: "priority",
        label: "Priority",
        kind: "select",
        required: true,
        options: ["normal", "high", "low"],
      },
      { name: "title", label: "Title", required: true },
      {
        name: "state",
        label: "State",
        kind: "select",
        required: true,
        options: ["to_do", "waiting", "done", "canceled"],
      },
      { name: "due_date", label: "Due date / follow-up", kind: "date" },
      { name: "description", label: "Description", kind: "textarea" },
    ],
    columns: ["state", "due_date"],
  },
  contacts: {
    table: "contacts",
    title: "Contacts & mentors",
    singular: "contact",
    label: "name",
    description: "Keep people in one place and reuse them across your work.",
    fields: [
      {
        name: "contact_type",
        label: "Relationship",
        kind: "select",
        required: true,
        options: [
          "other",
          "mentor",
          "professor",
          "clinician",
          "coordinator",
          "peer",
        ],
      },
      { name: "last_contacted", label: "Last contacted", kind: "date" },
      { name: "name", label: "Name", required: true },
      { name: "organization", label: "Organization" },
      { name: "email", label: "Email", kind: "email" },
      { name: "notes", label: "Notes / mentoring context", kind: "textarea" },
    ],
    columns: ["organization", "email"],
  },
};

export function definitionFor(resource: string) {
  // Never accept an arbitrary table name from a form or URL.
  if (!Object.hasOwn(definitions, resource))
    throw new Error("Unknown workspace section.");
  return definitions[resource];
}
export function humanize(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/^./, (letter) => letter.toUpperCase());
}
