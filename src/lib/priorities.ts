export type Action = {
  id: string;
  due_date: string | null;
  priority: string;
  state: string;
  title: string;
};
export function prioritizeActions<T extends Action>(actions: T[], day: string) {
  const rank: Record<string, number> = { high: 0, normal: 1, low: 2 };
  return actions
    .filter(
      (action) =>
        action.state === "to_do" &&
        (!action.due_date || action.due_date <= day),
    )
    .sort((a, b) => {
      // Explicit due dates first, oldest first; priority breaks equal-date ties.
      const date = (a.due_date ?? "9999-12-31").localeCompare(
        b.due_date ?? "9999-12-31",
      );
      return (
        date ||
        (rank[a.priority] ?? 1) - (rank[b.priority] ?? 1) ||
        a.title.localeCompare(b.title)
      );
    });
}
