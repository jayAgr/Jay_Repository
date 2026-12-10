"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const sections = [
  {
    title: "Daily",
    links: [
      ["dashboard", "Command Center"],
      ["tasks", "Tasks"],
      ["calendar", "Calendar"],
    ],
  },
  {
    title: "Experience",
    links: [
      ["opportunities", "Opportunities"],
      ["experiences", "Experiences"],
      ["hours", "Hours log"],
      ["projects", "Projects"],
    ],
  },
  {
    title: "Plan",
    links: [
      ["timeline", "Timeline"],
      ["milestones", "Milestones"],
      ["courses", "Courses"],
      ["degree-requirements", "Requirements"],
    ],
  },
  {
    title: "People & records",
    links: [
      ["contacts", "People"],
      ["files", "Documents"],
      ["analytics", "Analytics"],
    ],
  },
  {
    title: "Medical school",
    links: [
      ["mcat-plans", "MCAT"],
      ["study-sessions", "Study sessions"],
      ["applications", "Applications"],
    ],
  },
  {
    title: "System",
    links: [
      ["reminders", "Reminders"],
      ["backup", "Backup / export"],
      ["integrations", "Integrations"],
    ],
  },
];

export function WorkspaceNav() {
  const pathname = usePathname();
  const [expanded, setExpanded] = useState(false);
  const active = (path: string) =>
    pathname === `/${path}` || pathname.startsWith(`/${path}/`);
  const current = sections
    .flatMap((section) => section.links)
    .find(([path]) => active(path))?.[1];
  return (
    <nav className="workspace-nav grouped-nav" aria-label="Workspace sections">
      <button
        className="nav-toggle button secondary"
        aria-expanded={expanded}
        aria-controls="workspace-links"
        onClick={() => setExpanded(!expanded)}
      >
        {expanded ? "Close navigation" : "Browse workspace"}
        <span>{current}</span>
      </button>
      <div
        id="workspace-links"
        className={`nav-groups ${expanded ? "is-expanded" : ""}`}
      >
        {sections.map((section) => (
          <details
            key={`${section.title}-${pathname}`}
            className="nav-group"
            open
          >
            <summary>{section.title}</summary>
            {section.links.map(([path, label]) => (
              <Link
                key={path}
                href={`/${path}`}
                aria-current={active(path) ? "page" : undefined}
                onClick={() => setExpanded(false)}
              >
                {label}
              </Link>
            ))}
          </details>
        ))}
      </div>
    </nav>
  );
}
