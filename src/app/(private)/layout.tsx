import { WorkspaceNav } from "@/components/workspace-nav";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { signOut } from "./actions";
export default async function PrivateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await requireUser();
  return (
    <>
      <a className="skip-link" href="#workspace">
        Skip to workspace
      </a>
      <header className="site-header">
        <Link className="brand" href="/dashboard">
          Fieldnotes
        </Link>
        <form action={signOut}>
          <button className="button">Sign out</button>
        </form>
      </header>
      <div className="workspace-shell">
        <WorkspaceNav />
        <main id="workspace" className="workspace">
          {children}
        </main>
      </div>
    </>
  );
}
