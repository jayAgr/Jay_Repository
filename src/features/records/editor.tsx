"use client";

import Link from "next/link";
import { useActionState } from "react";
import { humanize, type Definition } from "./config";
import { saveRecord } from "./actions";
import type { RecordRow } from "./validation";

export function RecordEditor({
  resource,
  definition,
  record,
  choices,
}: {
  resource: string;
  definition: Definition;
  record?: RecordRow;
  choices: Record<string, { id: string; label: string }[]>;
}) {
  const [state, action, pending] = useActionState(
    saveRecord.bind(null, resource, record?.id ?? null),
    { error: "" },
  );
  return (
    <form action={action} className="record-form">
      {definition.fields.map((field) => (
        <div className="field" key={field.name}>
          <label htmlFor={field.name}>
            {field.label}
            {field.required ? " *" : ""}
          </label>
          {field.reference || field.kind === "select" ? (
            <select
              id={field.name}
              name={field.name}
              defaultValue={String(
                record?.[field.name] ?? field.options?.[0] ?? "",
              )}
              required={field.required}
            >
              {!field.required && <option value="">None</option>}
              {field.reference
                ? choices[field.name]?.map((choice) => (
                    <option key={choice.id} value={choice.id}>
                      {choice.label}
                    </option>
                  ))
                : field.options?.map((value) => (
                    <option key={value} value={value}>
                      {humanize(value)}
                    </option>
                  ))}
            </select>
          ) : field.kind === "textarea" ? (
            <textarea
              id={field.name}
              name={field.name}
              rows={5}
              defaultValue={String(record?.[field.name] ?? "")}
              maxLength={10000}
            />
          ) : (
            <input
              id={field.name}
              name={field.name}
              type={field.kind ?? "text"}
              required={field.required}
              defaultValue={String(record?.[field.name] ?? "")}
              min={field.min ?? 0}
              max={field.max}
              step={field.kind === "number" ? "any" : undefined}
              maxLength={field.kind === "url" ? 2048 : 200}
            />
          )}
          {field.reference && !choices[field.name]?.length && <p className="muted"><Link href={`/${field.reference}/new`}>Create a related record first</Link>.</p>}
        </div>
      ))}
      <p role="status" className="form-message">
        {state.error}
      </p>
      <button className="button" disabled={pending}>
        {pending ? "Saving…" : `Save ${definition.singular}`}
      </button>
    </form>
  );
}
