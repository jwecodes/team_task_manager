"use client";

import { useRouter } from "next/navigation";

type Project = {
  id: string;
  name: string;
};

type Props = {
  projects: Project[];
  currentProject?: string;
  currentStatus?: string;
  currentMine?: string;
  overdueCount: number;
};

export function TaskFilters({
  projects,
  currentProject,
  currentStatus,
  currentMine,
  overdueCount,
}: Props) {
  const router = useRouter();

  function buildUrl(updates: Record<string, string | undefined>) {
    const next: Record<string, string> = {};
    if (currentStatus) next.status = currentStatus;
    if (currentProject) next.project = currentProject;
    if (currentMine) next.mine = currentMine;

    Object.entries(updates).forEach(([k, v]) => {
      if (v) next[k] = v;
      else delete next[k];
    });

    const qs = new URLSearchParams(next).toString();
    return `/tasks${qs ? `?${qs}` : ""}`;
  }

  return (
    <div className="card flex flex-wrap items-center gap-3 p-4">
      <span className="text-sm" style={{ color: "var(--muted)" }}>
        Filter by:
      </span>

      {/* Project filter */}
      <select
        className="input w-auto text-sm"
        style={{ width: "auto" }}
        value={currentProject || ""}
        onChange={(e) =>
          router.push(buildUrl({ project: e.target.value || undefined }))
        }
      >
        <option value="">All projects</option>
        {projects.map((p) => (
          <option key={p.id} value={p.id}>
            {p.name}
          </option>
        ))}
      </select>

      {/* My tasks toggle */}
      <button
        type="button"
        onClick={() =>
          router.push(buildUrl({ mine: currentMine === "1" ? undefined : "1" }))
        }
        className="btn btn-secondary text-sm"
        style={{
          background: currentMine === "1" ? "var(--primary)" : undefined,
          color: currentMine === "1" ? "var(--primary-foreground)" : undefined,
          borderColor: currentMine === "1" ? "var(--primary)" : undefined,
        }}
      >
        {currentMine === "1" ? "✓ " : ""}My tasks
      </button>

      {/* Overdue badge */}
      {overdueCount > 0 ? (
        <button
          type="button"
          onClick={() => router.push(buildUrl({ status: "OVERDUE" }))}
          className="btn text-sm"
          style={{
            background: "color-mix(in srgb, var(--danger) 10%, transparent)",
            color: "var(--danger)",
            border: "1px solid color-mix(in srgb, var(--danger) 25%, transparent)",
          }}
        >
          ⚠ {overdueCount} overdue
        </button>
      ) : null}

      {/* Clear filters */}
      {(currentStatus || currentProject || currentMine) ? (
        <button
          type="button"
          onClick={() => router.push("/tasks")}
          className="ml-auto text-xs"
          style={{ color: "var(--muted)" }}
        >
          Clear filters ×
        </button>
      ) : null}
    </div>
  );
}