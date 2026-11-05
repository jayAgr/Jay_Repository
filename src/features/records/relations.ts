// Explicit relational joins. Adding a module does not create another task system.
export const relations = [
  {
    table: "experience_tasks",
    left: "experiences",
    leftColumn: "experience_id",
    right: "tasks",
    rightColumn: "task_id",
  },
  {
    table: "project_tasks",
    left: "projects",
    leftColumn: "project_id",
    right: "tasks",
    rightColumn: "task_id",
  },
  {
    table: "milestone_tasks",
    left: "milestones",
    leftColumn: "milestone_id",
    right: "tasks",
    rightColumn: "task_id",
  },
  {
    table: "requirement_tasks",
    left: "degree-requirements",
    leftColumn: "requirement_id",
    right: "tasks",
    rightColumn: "task_id",
  },
  {
    table: "application_tasks",
    left: "applications",
    leftColumn: "application_id",
    right: "tasks",
    rightColumn: "task_id",
  },
  {
    table: "study_plan_tasks",
    left: "mcat-plans",
    leftColumn: "plan_id",
    right: "tasks",
    rightColumn: "task_id",
  },
  {
    table: "requirement_courses",
    left: "degree-requirements",
    leftColumn: "requirement_id",
    right: "courses",
    rightColumn: "course_id",
  },
  {
    table: "task_contacts",
    left: "tasks",
    leftColumn: "task_id",
    right: "contacts",
    rightColumn: "contact_id",
  },
] as const;
