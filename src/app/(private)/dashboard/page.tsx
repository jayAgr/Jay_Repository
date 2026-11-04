import Link from "next/link";
import { requireUser } from "@/lib/auth";

export default async function DashboardPage() {
  const { user } = await requireUser();
  return (
    <>
      <h1>Your workspace</h1>
      <p>Signed in as {user.email}</p>
      <p>Your private foundation is connected. Opportunity entry comes next.</p>
      <Link className="button" href="/opportunities">
        View opportunities
      </Link>
    </>
  );
}
