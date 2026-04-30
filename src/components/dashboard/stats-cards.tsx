type Props = {
  totalTasks: number;
  inProgressTasks: number;
  completedTasks: number;
  overdueTasks: number;
};

export function StatsCards({
  totalTasks,
  inProgressTasks,
  completedTasks,
  overdueTasks,
}: Props) {
  const items = [
    {
      label: "Total tasks",
      value: totalTasks,
      tone: "default",
    },
    {
      label: "In progress",
      value: inProgressTasks,
      tone: "warning",
    },
    {
      label: "Completed",
      value: completedTasks,
      tone: "success",
    },
    {
      label: "Overdue",
      value: overdueTasks,
      tone: "danger",
    },
  ] as const;

  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
      {items.map((item) => {
        const toneClass =
          item.tone === "danger"
            ? "border-[var(--danger)]/20 bg-[var(--danger)]/5"
            : item.tone === "success"
            ? "border-emerald-500/20 bg-emerald-500/5"
            : item.tone === "warning"
            ? "border-amber-500/20 bg-amber-500/5"
            : "border-[var(--border)] bg-[var(--surface)]";

        return (
          <div
            key={item.label}
            className={`card border p-5 ${toneClass}`}
          >
            <p className="text-sm text-[var(--muted)]">{item.label}</p>
            <p className="mt-2 text-3xl font-semibold">{item.value}</p>
          </div>
        );
      })}
    </div>
  );
}