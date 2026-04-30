export function getTaskStatusMeta(
  status: "TODO" | "IN_PROGRESS" | "DONE",
  dueDate?: Date | null
) {
  const isOverdue =
    !!dueDate && status !== "DONE" && new Date(dueDate) < new Date();

  if (isOverdue) {
    return {
      label: "Overdue",
      className:
        "border border-[var(--danger)]/30 bg-[var(--danger)]/10 text-[var(--danger)]",
    };
  }

  if (status === "DONE") {
    return {
      label: "Done",
      className:
        "border border-emerald-500/20 bg-emerald-500/10 text-emerald-300 dark:text-emerald-300",
    };
  }

  if (status === "IN_PROGRESS") {
    return {
      label: "In progress",
      className:
        "border border-amber-500/20 bg-amber-500/10 text-amber-300 dark:text-amber-300",
    };
  }

  return {
    label: "To do",
    className:
      "border border-[var(--border)] bg-[var(--surface)] text-[var(--muted)]",
  };
}