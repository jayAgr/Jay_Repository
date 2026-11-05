"use client";
import { useActionState } from "react";
import { restoreRecords } from "./actions";
export function RestoreForm() {
  const [state, action, pending] = useActionState(restoreRecords, {
    message: "",
  });
  return (
    <form action={action} className="record-form">
      <label htmlFor="backup">Records JSON export</label>
      <input
        id="backup"
        name="backup"
        type="file"
        accept=".json,application/json"
        required
      />
      <label>
        <input name="confirm" type="checkbox" value="yes" required /> I
        understand this imports records only into an empty workspace.
      </label>
      <p role="status">{state.message}</p>
      <button className="button" disabled={pending}>
        {pending ? "Restoring…" : "Restore records"}
      </button>
    </form>
  );
}
