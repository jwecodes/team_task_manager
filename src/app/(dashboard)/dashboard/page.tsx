import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/workspace";

function ProgressBar({ value, max }: { value: number; max: number }) {
  const pct = max === 0 ? 0 : Math.round((value / max) * 100);
  return (
    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-offset)]">
      <div
        className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

function StatCard({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: number | string;
  sub?: string;
  accent?: string;
}) {
  return (
    <div className="card flex flex-col gap-1 p-5">
      <p className="text-xs uppercase tracking-widest text-[var(--muted)]">{label}</p>
      <p
        className="text-3xl font-bold tabular-nums"
        style={accent ? { color: accent } : undefined}
      >
        {value}
      </p>
      {sub ? <p className="text-sm text-[var(--muted)]">{sub}</p> : null}
    </div>
  );
}

export default async function DashboardPage() {
  const { user, workspace } = await requireWorkspace();

  const [projects, allTasks, members] = await Promise.all([
    prisma.project.findMany({
      where: { workspaceId: workspace.id },
      include: {
        tasks: {
          select: {
            id: true,
            status: true,
            dueDate: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.task.findMany({
      where: {
        project: { workspaceId: workspace.id },
      },
      include: {
        project: { select: { id: true, name: true } },
        assignedTo: { select: { fullName: true, email: true } },
        createdBy: { select: { fullName: true, email: true } },
      },
      orderBy: { updatedAt: "desc" },
      take: 100,
    }),
    prisma.workspaceMember.count({
      where: { workspaceId: workspace.id },
    }),
  ]);

  const now = new Date();

  const totalTasks = allTasks.length;
  const doneTasks = allTasks.filter((t) => t.status === "DONE").length;
  const inProgressTasks = allTasks.filter((t) => t.status === "IN_PROGRESS").length;
  const overdueTasks = allTasks.filter(
    (t) => t.status !== "DONE" && t.dueDate && new Date(t.dueDate) < now
  );

  const myTasks = allTasks.filter(
    (t) => t.assignedTo?.email === user.email && t.status !== "DONE"
  );

  const recentActivity = allTasks.slice(0, 8);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-6">
        <h1 className="text-2xl font-semibold">
          Welcome back
          {user.fullName ? `, ${user.fullName.split(" ")[0]}` : ""}
        </h1>
        <p className="mt-1 text-[var(--muted)]">
          {workspace.name} · {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}
        </p>
      </div>

      {/* KPI row */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Projects" value={projects.length} sub={`${workspace.name}`} />
        <StatCard label="Total tasks" value={totalTasks} sub={`${doneTasks} done`} />
        <StatCard
          label="In progress"
          value={inProgressTasks}
          sub="active tasks"
          accent="var(--primary)"
        />
        <StatCard
          label="Overdue"
          value={overdueTasks.length}
          sub="need attention"
          accent={overdueTasks.length > 0 ? "var(--danger)" : undefined}
        />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        {/* Projects with progress */}
        <div className="card p-6">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-xl font-semibold">Projects</h2>
            <Link href="/projects" className="text-sm text-[var(--primary)] hover:underline">
              View all
            </Link>
          </div>

          {projects.length ? (
            <div className="space-y-4">
              {projects.map((project) => {
                const total = project.tasks.length;
                const done = project.tasks.filter((t) => t.status === "DONE").length;
                const inProgress = project.tasks.filter((t) => t.status === "IN_PROGRESS").length;
                const overdueCount = project.tasks.filter(
                  (t) =>
                    t.status !== "DONE" &&
                    t.dueDate &&
                    new Date(t.dueDate) < now
                ).length;
                const pct = total === 0 ? 0 : Math.round((done / total) * 100);

                return (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="block rounded-2xl bg-[var(--surface)] p-4 transition hover:bg-[var(--surface-offset)]"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="min-w-0">
                        <p className="font-semibold truncate">{project.name}</p>
                        {project.description ? (
                          <p className="mt-0.5 truncate text-sm text-[var(--muted)]">
                            {project.description}
                          </p>
                        ) : null}
                      </div>

                      <div className="flex flex-shrink-0 flex-col items-end gap-1">
                        <span className="text-sm font-semibold tabular-nums text-[var(--primary)]">
                          {pct}%
                        </span>
                        {overdueCount > 0 ? (
                          <span className="rounded-full bg-[var(--danger)]/10 px-2 py-0.5 text-[10px] text-[var(--danger)]">
                            {overdueCount} overdue
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <ProgressBar value={done} max={total} />

                    <div className="mt-3 flex gap-3 text-xs text-[var(--muted)]">
                      <span>{total} tasks</span>
                      <span>·</span>
                      <span>{inProgress} in progress</span>
                      <span>·</span>
                      <span>{done} done</span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl bg-[var(--surface)] p-8 text-center">
              <svg
                className="mx-auto mb-3 text-[var(--muted)]"
                width="40"
                height="40"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              >
                <path d="M2 7a2 2 0 0 1 2-2h4l2 3h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" />
              </svg>
              <p className="font-medium">No projects yet</p>
              <p className="mt-1 text-sm text-[var(--muted)]">
                Create your first project to start tracking work.
              </p>
              <Link href="/projects" className="btn btn-primary mt-4 inline-block text-sm">
                Create project
              </Link>
            </div>
          )}
        </div>

        {/* Right column */}
        <div className="space-y-6">
          {/* My tasks */}
          <div className="card p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-semibold">My open tasks</h2>
              <Link href="/tasks" className="text-xs text-[var(--primary)] hover:underline">
                View all
              </Link>
            </div>

            {myTasks.length ? (
              <div className="space-y-2">
                {myTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center gap-3 rounded-xl bg-[var(--surface)] p-3"
                  >
                    <span
                      className={`h-2 w-2 flex-shrink-0 rounded-full ${
                        task.status === "IN_PROGRESS"
                          ? "bg-[var(--primary)]"
                          : "bg-[var(--muted)]"
                      }`}
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{task.title}</p>
                      <p className="truncate text-xs text-[var(--muted)]">
                        {task.project.name}
                      </p>
                    </div>
                  </div>
                ))}
                {myTasks.length > 5 ? (
                  <p className="pt-1 text-center text-xs text-[var(--muted)]">
                    +{myTasks.length - 5} more
                  </p>
                ) : null}
              </div>
            ) : (
              <p className="rounded-xl bg-[var(--surface)] p-4 text-center text-sm text-[var(--muted)]">
                You have no open tasks 🎉
              </p>
            )}
          </div>

          {/* Overdue tasks */}
          {overdueTasks.length > 0 ? (
            <div className="card p-5">
              <h2 className="mb-4 font-semibold text-[var(--danger)]">
                ⚠ Overdue tasks
              </h2>
              <div className="space-y-2">
                {overdueTasks.slice(0, 5).map((task) => (
                  <div
                    key={task.id}
                    className="rounded-xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-3"
                  >
                    <p className="truncate text-sm font-medium">{task.title}</p>
                    <div className="mt-1 flex flex-wrap gap-2 text-xs text-[var(--muted)]">
                      <span>{task.project.name}</span>
                      {task.dueDate ? (
                        <>
                          <span>·</span>
                          <span className="text-[var(--danger)]">
                            Due {new Date(task.dueDate).toLocaleDateString()}
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>
                ))}
                {overdueTasks.length > 5 ? (
                  <p className="pt-1 text-center text-xs text-[var(--muted)]">
                    +{overdueTasks.length - 5} more overdue
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Team size */}
          <div className="card p-5">
            <h2 className="mb-3 font-semibold">Team</h2>
            <div className="flex items-center justify-between rounded-xl bg-[var(--surface)] p-4">
              <p className="text-sm text-[var(--muted)]">Members</p>
              <p className="text-2xl font-bold tabular-nums">{members}</p>
            </div>
            <Link
              href="/team"
              className="mt-3 block text-center text-xs text-[var(--primary)] hover:underline"
            >
              Manage team →
            </Link>
          </div>
        </div>
      </div>

      {/* Recent activity */}
      <div className="card p-6">
        <h2 className="mb-5 text-xl font-semibold">Recent activity</h2>

        {recentActivity.length ? (
          <div className="space-y-3">
            {recentActivity.map((task) => {
              const isOverdue =
                task.status !== "DONE" &&
                task.dueDate &&
                new Date(task.dueDate) < now;

              return (
                <div
                  key={task.id}
                  className="flex flex-col gap-3 rounded-2xl bg-[var(--surface)] p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                        task.status === "DONE"
                          ? "bg-emerald-500/15 text-emerald-400"
                          : task.status === "IN_PROGRESS"
                          ? "bg-[var(--primary)]/15 text-[var(--primary)]"
                          : "bg-[var(--muted)]/15 text-[var(--muted)]"
                      }`}
                    >
                      {task.status === "DONE"
                        ? "✓"
                        : task.status === "IN_PROGRESS"
                        ? "▶"
                        : "○"}
                    </span>

                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{task.title}</p>
                      <p className="text-xs text-[var(--muted)]">
                        {task.project.name}
                        {task.assignedTo
                          ? ` · ${task.assignedTo.fullName || task.assignedTo.email}`
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${
                        task.status === "DONE"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : task.status === "IN_PROGRESS"
                          ? "bg-[var(--primary)]/10 text-[var(--primary)]"
                          : "border border-[var(--border)] text-[var(--muted)]"
                      }`}
                    >
                      {task.status === "IN_PROGRESS"
                        ? "In progress"
                        : task.status === "DONE"
                        ? "Done"
                        : "To do"}
                    </span>

                    {isOverdue ? (
                      <span className="rounded-full bg-[var(--danger)]/10 px-3 py-1 text-xs text-[var(--danger)]">
                        Overdue
                      </span>
                    ) : null}

                    <span className="text-xs text-[var(--muted)]">
                      {new Date(task.updatedAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl bg-[var(--surface)] p-8 text-center">
            <p className="font-medium">No activity yet</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Tasks will appear here once created.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}