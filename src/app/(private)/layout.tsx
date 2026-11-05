import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { signOut } from "./actions";
const sections = [
  ["dashboard", "Overview"],
  ["opportunities", "Opportunities"],
  ["tasks", "Tasks"],
  ["contacts", "People"],
  ["experiences", "Experiences"],
  ["hours", "Hours"],
  ["projects", "Projects"],
  ["milestones", "Milestones"],
  ["courses", "Courses"],
  ["degree-requirements", "Requirements"],
  ["mcat-plans", "MCAT"],
  ["study-sessions", "Study"],
  ["applications", "Applications"],
  ["calendar", "Calendar"],
  ["timeline", "Timeline"],
  ["reminders", "Reminders"],
  ["analytics", "Analytics"],
  ["files", "Files"],
  ["backup", "Backup"],
  ["integrations", "Integrations"],
];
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
        <nav className="workspace-nav" aria-label="Workspace">
          {sections.map(([path, label]) => (
            <Link key={path} href={`/${path}`}>
              {label}
            </Link>
          ))}
        </nav>
        <main id="workspace" className="workspace">
          {children}
        </main>
      </div>
    </>
  );
}
