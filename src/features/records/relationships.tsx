import Link from "next/link";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireUser } from "@/lib/auth";
import { relations } from "./relations";
import { definitionFor } from "./config";
import { changeRelationship } from "./relationship-actions";
import type { RecordRow } from "./validation";

export async function RecordRelationships({
  resource,
  id,
}: {
  resource: string;
  id: string;
}) {
  const { supabase } = await requireUser();
  const db: SupabaseClient = supabase;
  return (
    <section className="related-records">
      {await Promise.all(
        relations.map(async (relation, index) => {
          if (relation.left !== resource) return null;
          const target = definitionFor(relation.right);
          const [records, links] = await Promise.all([
            db.from(target.table).select("*").order("created_at").limit(1000),
            db.from(relation.table).select("*").eq(relation.leftColumn, id),
          ]);
          if (records.error || links.error)
            throw new Error("Unable to load related records.");
          const linked = new Set(
            links.data!.map((row) => String(row[relation.rightColumn])),
          );
          const choices = records.data as RecordRow[];
          return (
            <section key={relation.table}>
              <h2>Linked {target.title.toLowerCase()}</h2>
              <ul>
                {choices
                  .filter((row) => linked.has(row.id))
                  .map((row) => (
                    <li key={row.id}>
                      <Link href={`/${relation.right}/${row.id}`}>
                        {String(row[target.label])}
                      </Link>
                      <form
                        action={changeRelationship.bind(null, index, id, true)}
                      >
                        <input type="hidden" name="related_id" value={row.id} />
                        <button className="text-button">
                          Unlink {target.singular}
                        </button>
                      </form>
                    </li>
                  ))}
              </ul>
              <form
                className="filters"
                action={changeRelationship.bind(null, index, id, false)}
              >
                <div className="field">
                  <label htmlFor={relation.table}>
                    Existing {target.singular}
                  </label>
                  <select id={relation.table} name="related_id" required>
                    <option value="">Choose</option>
                    {choices
                      .filter((row) => !linked.has(row.id))
                      .map((row) => (
                        <option key={row.id} value={row.id}>
                          {String(row[target.label])}
                        </option>
                      ))}
                  </select>
                </div>
                <button className="button secondary">
                  Link {target.singular}
                </button>
                <Link href={`/${relation.right}/new`}>
                  Create {target.singular}
                </Link>
              </form>
            </section>
          );
        }),
      )}
    </section>
  );
}
