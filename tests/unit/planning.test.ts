import { calendarFile } from "../../src/lib/calendar-format.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import { prioritizeActions } from "../../src/lib/priorities.ts";
import { csvCell } from "../../src/lib/csv.ts";
import {
  validDate,
  parseRecord,
} from "../../src/features/records/validation.ts";

test("attention uses due dates, filters closed/future actions, and preserves source order", () => {
  const source = [
    {
      id: "future",
      title: "Future",
      state: "to_do",
      priority: "high",
      due_date: "2027-02-01",
    },
    {
      id: "undated",
      title: "Undated",
      state: "to_do",
      priority: "high",
      due_date: null,
    },
    {
      id: "due",
      title: "Due",
      state: "to_do",
      priority: "normal",
      due_date: "2027-01-01",
    },
    {
      id: "urgent",
      title: "Urgent",
      state: "to_do",
      priority: "high",
      due_date: "2027-01-01",
    },
    {
      id: "waiting",
      title: "Waiting",
      state: "waiting",
      priority: "high",
      due_date: "2026-01-01",
    },
    {
      id: "done",
      title: "Done",
      state: "done",
      priority: "high",
      due_date: "2026-01-01",
    },
  ];
  assert.deepEqual(
    prioritizeActions(source, "2027-01-01").map((row) => row.id),
    ["urgent", "due", "undated"],
  );
  assert.equal(source[0].id, "future");
});
test("CSV neutralizes formulas and escapes quotes", () => {
  for (const value of [
    "=1+1",
    "  =1+1",
    "+SUM(A1)",
    "-1",
    "@SUM(A1)",
    "\t=1",
    "\n=1",
  ])
    assert.ok(csvCell(value).startsWith("\"'"));
  assert.equal(csvCell('a,"b"'), '"a,""b"""');
});
test("calendar date validation rejects impossible and normalized dates", () => {
  assert.equal(validDate("2028-02-29"), true);
  for (const value of ["2027-02-29", "2027-13-01", "2027-04-31", "tomorrow"])
    assert.equal(validDate(value), false);
});
test("server form validation strips unlisted fields and rejects invalid selections", () => {
  const definition = {
    table: "tasks" as const,
    title: "Tasks",
    singular: "task",
    label: "title",
    description: "",
    columns: [],
    fields: [
      { name: "title", label: "Title", required: true },
      { name: "state", label: "State", options: ["to_do", "done"] },
    ],
  };
  const form = new FormData();
  form.set("title", "  Follow up  ");
  form.set("state", "to_do");
  form.set("owner_id", "spoofed");
  assert.deepEqual(parseRecord(definition, form), {
    title: "Follow up",
    state: "to_do",
  });
  form.set("state", "invalid");
  assert.throws(() => parseRecord(definition, form), /valid state/);
});

test("calendar export escapes injected lines and folds Unicode titles", () => {
  const text = calendarFile([
    {
      id: "safe-id",
      date: "2027-01-01",
      label: "A\nBEGIN:VEVENT," + "神経".repeat(40),
      href: "/tasks/safe",
      kind: "Task",
    },
  ]);
  assert.equal(
    text.split("\r\n").filter((line) => line === "BEGIN:VEVENT").length,
    1,
  );
  assert.ok(text.includes("A\\nBEGIN:VEVENT\\,"));
  assert.ok(text.split("\r\n").every((line) => Buffer.byteLength(line) <= 75));
  assert.ok(text.includes("DTEND;VALUE=DATE:20270102"));
});
