"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
export function WorkspaceNav() {
  const pathname = usePathname();
  return (
    <nav className="workspace-nav" aria-label="Workspace sections">
      {sections.map(([path, label]) => (
        <Link
          key={path}
          href={`/${path}`}
          aria-current={
            pathname === `/${path}` || pathname.startsWith(`/${path}/`)
              ? "page"
              : undefined
          }
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
