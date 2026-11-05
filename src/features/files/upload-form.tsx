"use client";
import { useActionState, useState } from "react";
import { uploadFile } from "./actions";
export function UploadForm({
  choices,
}: {
  choices: Record<string, { id: string; label: string }[]>;
}) {
  const [source, setSource] = useState("");
  const [state, action, pending] = useActionState(uploadFile, { error: "" });
  return (
    <form action={action} className="record-form">
      <div className="field">
        <label htmlFor="file">Document</label>
        <input
          id="file"
          name="file"
          type="file"
          accept=".pdf,.txt,.png,.jpg,.jpeg,.docx"
          required
        />
      </div>
      <p className="muted">
        Private downloads only. Up to 10 MiB. PDFs, text, PNG, JPEG, DOCX. No
        public sharing or inline previews.
      </p>
      <div className="field">
        <label htmlFor="source">Attach to</label>
        <select
          id="source"
          name="source"
          value={source}
          onChange={(event) => setSource(event.target.value)}
        >
          <option value="">Standalone file</option>
          {Object.keys(choices).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>
      {source && (
        <div className="field">
          <label htmlFor="related_id">Related record</label>
          <select id="related_id" name="related_id" required>
            <option value="">Choose</option>
            {choices[source].map((row) => (
              <option key={row.id} value={row.id}>
                {row.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <p role="status">{state.error}</p>
      <button className="button" disabled={pending}>
        {pending ? "Uploading…" : "Upload private file"}
      </button>
    </form>
  );
}
