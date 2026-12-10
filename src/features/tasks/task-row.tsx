"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updateTask } from "./actions";

export type DashboardTask = {
  id: string;
  title: string;
  state: string;
  priority: string;
  due_date: string | null;
  updated_at: string;
};

export function TaskRow({ task, day }: { task: DashboardTask; day: string }) {
  const [state, action, pending] = useActionState(updateTask, {
    error: "",
    message: "",
  });
  return (
    <li className="task-row">
      <div className="task-summary">
        <Link className="task-title" href={`/tasks/${task.id}`}>
          {task.title}
        </Link>
        <span className="task-meta">
          {task.priority === "high" && (
            <span className="priority-label">High priority · </span>
          )}
          {task.state === "waiting" && task.due_date ? "Follow up " : ""}
          {task.due_date ? (
            <time dateTime={task.due_date}>{task.due_date}</time>
          ) : (
            "No date"
          )}
          {task.due_date && task.due_date < day && (
            <span>
              {" "}
              · {task.state === "waiting" ? "Follow-up overdue" : "Overdue"}
            </span>
          )}
        </span>
      </div>
      <form action={action} aria-label={`Actions for ${task.title}`}>
        <input type="hidden" name="id" value={task.id} />
        <input type="hidden" name="version" value={task.updated_at} />
        <div className="task-controls">
          <button
            className="button secondary compact"
            name="intent"
            value="complete"
            disabled={pending}
          >
            Complete<span className="sr-only"> {task.title}</span>
          </button>
          <details className="reschedule-control">
            <summary>
              Reschedule<span className="sr-only"> {task.title}</span>
            </summary>
            <div className="reschedule-fields">
              <label htmlFor={`date-${task.id}`}>
                {task.state === "waiting" ? "Follow-up date" : "Due date"}
              </label>
              <input
                key={task.due_date ?? "undated"}
                id={`date-${task.id}`}
                type="date"
                name="due_date"
                defaultValue={task.due_date ?? ""}
                disabled={pending}
              />
              <small>Clear the date to leave this unscheduled.</small>
              <button
                className="button secondary compact"
                name="intent"
                value="reschedule"
                disabled={pending}
              >
                Save date
              </button>
            </div>
          </details>
        </div>
        <p
          className={state.error ? "form-message" : "task-feedback"}
          role="status"
          aria-live="polite"
        >
          {pending ? "Saving…" : state.error || state.message}
        </p>
      </form>
    </li>
  );
}
