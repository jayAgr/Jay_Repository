import { today } from "@/lib/dates";
import { RecordContext } from "./context";
import { RecordRelationships } from "./relationships";
import type { SupabaseClient } from "@supabase/supabase-js";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { definitionFor, humanize } from "./config";
import { RecordEditor } from "./editor";
import { archiveRecord } from "./actions";
import { uuidPattern, type RecordRow } from "./validation";
import { OpportunityLinks } from "@/features/opportunities/links";

export type Filters = {
  q?: string;
  bucket?: string;
  status?: string;
  category?: string;
  kind?: string;
  archive?: string;
  page?: string;
};

export async function RecordWorkspace({
  resource,
  mode = "list",
  id,
  filters = {},
}: {
  resource: string;
  mode?: "list" | "new" | "detail" | "edit";
  id?: string;
  filters?: Filters;
}) {
  const { supabase } = await requireUser();
  const def = definitionFor(resource);
  // Dynamic forms use the runtime whitelist/validator; individual features retain generated types.
  const db: SupabaseClient = supabase;
  let record: RecordRow | undefined;
  if (id) {
    if (!uuidPattern.test(id)) notFound();
    const result = await db.from(def.table).select("*").eq("id", id).single();
    if (result.error || !result.data) notFound();
    record = result.data as RecordRow;
  }
  if (mode === "new" || mode === "edit") {
    const choices: Record<string, { id: string; label: string }[]> = {};
    for (const field of def.fields.filter((field) => field.reference)) {
      const reference = definitionFor(field.reference!);
      const { data, error } = await db
        .from(reference.table)
        .select("*")
        .limit(1000);
      if (error) throw new Error("Unable to load related records.");
      choices[field.name] = (data as RecordRow[]).map((row) => ({
        id: row.id,
        label: String(row[reference.label]),
      }));
    }
    return (
      <>
        <Link href={`/${resource}`}>← {def.title}</Link>
        <h1>
          {mode === "new" ? "New" : "Edit"} {def.singular}
        </h1>
        <p>Fields marked * are required.</p>
        <RecordEditor
          resource={resource}
          definition={def}
          record={record}
          choices={choices}
        />
      </>
    );
  }
  const referenceLabels: Record<string, string> = {};
  if (record)
    for (const field of def.fields.filter(
      (field) => field.reference && record![field.name],
    )) {
      const reference = definitionFor(field.reference!);
      const { data, error } = await db
        .from(reference.table)
        .select("*")
        .eq("id", record[field.name])
        .single();
      if (error) throw new Error("Unable to load linked record.");
      referenceLabels[field.name] = String(data[reference.label]);
    }
  if (record)
    return (
      <>
        <Link href={`/${resource}`}>← {def.title}</Link>
        <div className="page-heading">
          <h1>{String(record[def.label])}</h1>
          <Link className="button" href={`/${resource}/${record.id}/edit`}>
            Edit {def.singular}
          </Link>
        </div>
        <dl className="record-details">
          {def.fields.map((field) => (
            <div key={field.name}>
              <dt>{field.label}</dt>
              <dd>
                {record![field.name] == null ? (
                  "Not set"
                ) : field.reference ? (
                  <Link href={`/${field.reference}/${record![field.name]}`}>
                    {referenceLabels[field.name]}
                  </Link>
                ) : field.options ? (
                  humanize(String(record![field.name]))
                ) : (
                  String(record![field.name])
                )}
              </dd>
            </div>
          ))}
        </dl>
        {def.archive && (
          <form
            action={archiveRecord.bind(
              null,
              resource,
              record.id,
              !record.archived_at,
            )}
          >
            <button className="button secondary">
              {record.archived_at ? "Restore" : "Archive"} {def.singular}
            </button>
          </form>
        )}
        {resource === "opportunities" && <OpportunityLinks id={record.id} />}
        <RecordRelationships resource={resource} id={record.id} />
        <RecordContext resource={resource} id={record.id} />
      </>
    );
  const page = Math.min(
    100000,
    Math.max(0, Number.parseInt(filters.page ?? "0") || 0),
  );
  let query = db
    .from(def.table)
    .select("*", { count: "exact" })
    .order("created_at", { ascending: false });
  if (def.archive)
    query =
      filters.archive === "yes"
        ? query.not("archived_at", "is", null)
        : query.is("archived_at", null);
  const bucket =
    resource === "tasks" &&
    ["overdue", "today", "unscheduled", "waiting"].includes(
      filters.bucket ?? "",
    )
      ? filters.bucket
      : undefined;
  if (bucket) {
    query = query
      .is("archived_at", null)
      .eq("state", bucket === "waiting" ? "waiting" : "to_do");
    if (bucket === "overdue") query = query.lt("due_date", today());
    if (bucket === "today") query = query.eq("due_date", today());
    if (bucket === "unscheduled") query = query.is("due_date", null);
  }
  if (filters.q) query = query.ilike(def.label, `%${filters.q.slice(0, 100)}%`);
  const statusField = def.fields.find(
    (field) => field.name === "status" || field.name === "state",
  );
  if (filters.status && statusField?.options?.includes(filters.status))
    query = query.eq(statusField.name, filters.status);
  if (
    filters.category &&
    def.fields
      .find((field) => field.name === "category")
      ?.options?.includes(filters.category)
  )
    query = query.eq("category", filters.category);
  const kindField = def.fields.find((field) => field.name === "kind");
  if (filters.kind && kindField?.options?.includes(filters.kind))
    query = query.eq("kind", filters.kind);
  const { data, error, count } = await query.range(page * 50, page * 50 + 49);
  if (error) throw new Error("Unable to load your records.");
  const rows = data as RecordRow[];
  function pageLink(next: number) {
    const params = new URLSearchParams({ ...filters, page: String(next) });
    return `/${resource}?${params}`;
  }
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>{def.title}</h1>
          <p>{def.description}</p>
        </div>
        <Link className="button" href={`/${resource}/new`}>
          Add {def.singular}
        </Link>
      </div>
      {bucket && (
        <p className="muted">
          Showing {bucket} tasks · <Link href="/tasks">Show all tasks</Link>
        </p>
      )}
      <form className="filters" method="get">
        {resource === "tasks" && (
          <label>
            Time / state
            <select name="bucket" defaultValue={bucket ?? ""}>
              <option value="">All tasks</option>
              <option value="overdue">Overdue</option>
              <option value="today">Today</option>
              <option value="unscheduled">Unscheduled</option>
              <option value="waiting">Waiting</option>
            </select>
          </label>
        )}
        <label>
          Search
          <input name="q" defaultValue={filters.q} />
        </label>
        {statusField && (
          <label>
            Status
            <select name="status" defaultValue={filters.status ?? ""}>
              <option value="">All</option>
              {statusField.options!.map((value) => (
                <option key={value} value={value}>
                  {humanize(value)}
                </option>
              ))}
            </select>
          </label>
        )}
        {def.fields.find((field) => field.name === "category") && (
          <label>
            Category
            <select name="category" defaultValue={filters.category ?? ""}>
              <option value="">All</option>
              {def.fields
                .find((field) => field.name === "category")!
                .options!.map((value) => (
                  <option key={value} value={value}>
                    {humanize(value)}
                  </option>
                ))}
            </select>
          </label>
        )}
        {def.archive && (
          <div className="field">
            <label htmlFor="archive-filter">View</label>
            <select
              id="archive-filter"
              name="archive"
              defaultValue={filters.archive ?? ""}
            >
              <option value="">Current</option>
              <option value="yes">Archived</option>
            </select>
          </div>
        )}
        {kindField && (
          <div className="field">
            <label htmlFor="kind-filter">Kind</label>
            <select
              id="kind-filter"
              name="kind"
              defaultValue={filters.kind ?? ""}
            >
              <option value="">All</option>
              {kindField.options!.map((value) => (
                <option key={value} value={value}>
                  {humanize(value)}
                </option>
              ))}
            </select>
          </div>
        )}
        <button className="button secondary">Apply filters</button>
        <Link href={`/${resource}`}>Clear</Link>
      </form>
      <p className="muted">
        {count ?? 0} records · page {page + 1}
      </p>
      {rows.length ? (
        <div className="record-grid">
          {rows.map((row) => (
            <article className="record-card" key={row.id}>
              <h2>
                <Link href={`/${resource}/${row.id}`}>
                  {String(row[def.label])}
                </Link>
              </h2>
              <dl>
                {def.columns.map((column) => (
                  <div key={column}>
                    <dt>{humanize(column)}</dt>
                    <dd>
                      {row[column] == null
                        ? "—"
                        : humanize(String(row[column]))}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
        </div>
      ) : (
        <p className="empty-state">
          No matching records. Add one or change your filters.
        </p>
      )}
      <nav className="pagination" aria-label="Results pages">
        {page > 0 && <Link href={pageLink(page - 1)}>← Previous</Link>}
        {(page + 1) * 50 < (count ?? 0) && (
          <Link href={pageLink(page + 1)}>Next →</Link>
        )}
      </nav>
    </>
  );
}
