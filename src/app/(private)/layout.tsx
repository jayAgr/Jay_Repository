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
      <header className="site-header">
        <nav className="private-nav" aria-label="Workspace">
          <Link href="/dashboard">Dashboard</Link>
          <Link href="/opportunities">Opportunities</Link>
          <Link href="/tasks">Tasks</Link>
          <Link href="/contacts">Contacts</Link>
        </nav>
        <form action={signOut}>
          <button className="button">Sign out</button>
        </form>
      </header>
      <main className="workspace">{children}</main>
    </>
  );
}
