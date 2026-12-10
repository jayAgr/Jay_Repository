import { test } from "node:test";
import assert from "node:assert/strict";
import { parseQuickUpdate } from "../../src/features/tasks/quick-update.ts";

const id = "12345678-1234-4123-8123-123456789012";
const version = "2026-12-09T12:00:00.000Z";
function form(intent: string, date = "2028-02-29") {
  const value = new FormData();
  Object.entries({
    id,
    version,
    intent,
    due_date: date,
    owner_id: "forged",
    title: "overwrite",
  }).forEach(([key, item]) => value.set(key, item));
  return value;
}
test("quick actions accept only a narrow date or completion intent", () => {
  assert.deepEqual(parseQuickUpdate(form("reschedule")), {
    id,
    version,
    intent: "reschedule",
    due_date: "2028-02-29",
  });
  assert.deepEqual(parseQuickUpdate(form("reschedule", "")), {
    id,
    version,
    intent: "reschedule",
    due_date: null,
  });
  assert.deepEqual(parseQuickUpdate(form("complete")), {
    id,
    version,
    intent: "complete",
  });
});
test("quick actions reject impossible dates, missing versions, arbitrary ids and intents", () => {
  for (const date of [
    "2027-02-29",
    "2026-04-31",
    "tomorrow",
    "2026-12-09T12:00:00Z",
  ])
    assert.throws(
      () => parseQuickUpdate(form("reschedule", date)),
      /valid date/,
    );
  assert.throws(() => parseQuickUpdate(form("delete")), /valid task action/);
  const missing = form("complete");
  missing.delete("version");
  assert.throws(() => parseQuickUpdate(missing), /identified/);
  missing.set("version", version);
  missing.set("id", "another-table");
  assert.throws(() => parseQuickUpdate(missing), /identified/);
});
