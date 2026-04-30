import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/workspace";
import { TaskFilters } from "@/components/tasks/task-filters";

type SearchParams = Promise<{
  status?: string;
  project?: string;
  mine?: string;
}>;

export default async function TasksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const { user, workspace } = await requireWorkspace();

  const statusFilter =
    params.status && ["TODO", "IN_PROGRESS", "DONE"].includes(params.status)
      ? (params.status as "TODO" | "IN_PROGRESS" | "DONE")
      : undefined;

  const [tasks, projects] = await Promise.all([
    prisma.task.findMany({
      where: {
        project: { workspaceId: workspace.id },
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(params.project ? { projectId: params.project } : {}),
        ...(params.mine === "1" ? { assignedTo: { email: user.email } } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        assignedTo: { select: { fullName: true, email: true } },
      },
      orderBy: [{ dueDate: "asc" }, { createdAt: "desc" }],
    }),
    prisma.project.findMany({
      where: { workspaceId: workspace.id },
      select: { id: true, name: true },
      orderBy: { name: "asc" },
    }),
  ]);

  const now = new Date();

  const statusCounts = {
    all: tasks.length,
    todo: tasks.filter((t) => t.status === "TODO").length,
    inProgress: tasks.filter((t) => t.status === "IN_PROGRESS").length,
    done: tasks.filter((t) => t.status === "DONE").length,
    overdue: tasks.filter(
      (t) =>
        t.status !== "DONE" && t.dueDate && new Date(t.dueDate) < now
    ).length,
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-6">
        <h1 className="text-2xl font-semibold">All tasks</h1>
        <p className="mt-1" style={{ color: "var(--muted)" }}>
          Every task across all projects in {workspace.name}.
        </p>
      </div>

      {/* Status stat cards */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Total", value: statusCounts.all, key: undefined },
          { label: "To do", value: statusCounts.todo, key: "TODO" },
          { label: "In progress", value: statusCounts.inProgress, key: "IN_PROGRESS" },
          { label: "Done", value: statusCounts.done, key: "DONE" },
        ].map((s) => {
          const isActive =
            params.status === s.key || (!params.status && !s.key);
          const qs = s.key ? `?status=${s.key}` : "";

          return (
            <Link
              key={s.label}
              href={`/tasks${qs}`}
              className="card flex flex-col gap-1 p-4 transition"
              style={
                isActive
                  ? {
                      outline: "2px solid var(--primary)",
                      outlineOffset: "0px",
                    }
                  : {}
              }
            >
              <p
                className="text-xs uppercase tracking-widest"
                style={{ color: "var(--muted)" }}
              >
                {s.label}
              </p>
              <p className="text-2xl font-bold tabular-nums">{s.value}</p>
            </Link>
          );
        })}
      </div>

      {/* Filters — Client Component */}
      <TaskFilters
        projects={projects}
        currentProject={params.project}
        currentStatus={params.status}
        currentMine={params.mine}
        overdueCount={statusCounts.overdue}
      />

      {/* Task list */}
      <div className="card p-6">
        {tasks.length ? (
          <div className="space-y-3">
            {tasks.map((task) => {
              const isOverdue =
                task.status !== "DONE" &&
                task.dueDate &&
                new Date(task.dueDate) < now;

              return (
                <div
                  key={task.id}
                  className="rounded-2xl p-4"
                  style={{
                    background: isOverdue
                      ? "color-mix(in srgb, var(--danger) 8%, transparent)"
                      : "var(--surface)",
                    border: isOverdue
                      ? "1px solid color-mix(in srgb, var(--danger) 25%, transparent)"
                      : "none",
                  }}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className="h-2 w-2 flex-shrink-0 rounded-full"
                          style={{
                            background:
                              task.status === "DONE"
                                ? "var(--success)"
                                : task.status === "IN_PROGRESS"
                                ? "var(--primary)"
                                : "var(--muted)",
                          }}
                        />
                        <p className="font-medium">{task.title}</p>
                        {isOverdue ? (
                          <span
                            className="rounded-full px-2 py-0.5 text-[10px]"
                            style={{
                              background:
                                "color-mix(in srgb, var(--danger) 12%, transparent)",
                              color: "var(--danger)",
                            }}
                          >
                            overdue
                          </span>
                        ) : null}
                      </div>

                      <div
                        className="mt-1.5 flex flex-wrap gap-3 text-xs"
                        style={{ color: "var(--muted)" }}
                      >
                        <Link
                          href={`/projects/${task.project.id}`}
                          style={{ color: "var(--primary)" }}
                          className="hover:underline"
                        >
                          {task.project.name}
                        </Link>
                        <span>·</span>
                        <span>
                          {task.assignedTo?.fullName ||
                            task.assignedTo?.email ||
                            "Unassigned"}
                        </span>
                        {task.dueDate ? (
                          <>
                            <span>·</span>
                            <span
                              style={
                                isOverdue ? { color: "var(--danger)" } : {}
                              }
                            >
                              Due{" "}
                              {new Date(task.dueDate).toLocaleDateString()}
                            </span>
                          </>
                        ) : null}
                      </div>
                    </div>

                    <span
                      className="flex-shrink-0 rounded-full px-3 py-1 text-xs"
                      style={
                        task.status === "DONE"
                          ? {
                              background:
                                "color-mix(in srgb, var(--success) 15%, transparent)",
                              color: "var(--success)",
                            }
                          : task.status === "IN_PROGRESS"
                          ? {
                              background:
                                "color-mix(in srgb, var(--primary) 15%, transparent)",
                              color: "var(--primary)",
                            }
                          : {
                              border: "1px solid var(--border)",
                              color: "var(--muted)",
                            }
                      }
                    >
                      {task.status === "IN_PROGRESS"
                        ? "In progress"
                        : task.status === "DONE"
                        ? "Done"
                        : "To do"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div
            className="rounded-2xl p-10 text-center"
            style={{ background: "var(--surface)" }}
          >
            <svg
              className="mx-auto mb-3"
              style={{ color: "var(--muted)" }}
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M9 11l3 3 8-8" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
            <p className="font-medium">No tasks found</p>
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
              {params.status || params.project || params.mine
                ? "Try clearing your filters."
                : "Create tasks inside a project to see them here."}
            </p>
            {params.status || params.project || params.mine ? (
              <Link href="/tasks" className="btn btn-primary mt-4 inline-block text-sm">
                Clear filters
              </Link>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}