import { requireUser } from "@/lib/auth";

export default async function OpportunitiesPage() {
  const { user, supabase } = await requireUser();
  // No owner filter: PostgreSQL must enforce ownership through the user's JWT.
  const { data, error } = await supabase
    .from("opportunities")
    .select("id, name, owner_id")
    .order("created_at");
  if (error || data?.some((record) => record.owner_id !== user.id)) {
    throw new Error("Unable to load your opportunities securely.");
  }
  return (
    <>
      <h1>Your opportunities</h1>
      <p>
        Only your saved records appear here. Adding and editing arrive in Step
        4.
      </p>
      {data.length ? (
        <ul>
          {data.map((record) => (
            <li key={record.id}>{record.name}</li>
          ))}
        </ul>
      ) : (
        <p>No opportunities yet.</p>
      )}
    </>
  );
}
