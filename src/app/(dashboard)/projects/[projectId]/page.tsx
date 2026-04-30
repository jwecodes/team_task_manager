import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/workspace";
import { CreateTaskForm } from "@/components/tasks/create-task-form";
import { TaskRow } from "@/components/tasks/task-row";

type Props = {
  params: Promise<{ projectId: string }>;
};

export default async function ProjectDetailPage({ params }: Props) {
  const { projectId } = await params;
  const { user, workspace, role } = await requireWorkspace();

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      workspaceId: workspace.id,
    },
    include: {
      createdBy: {
        select: { fullName: true, email: true },
      },
      tasks: {
        include: {
          assignedTo: {
            select: { id: true, fullName: true, email: true },
          },
          createdBy: {
            select: { fullName: true, email: true },
          },
        },
        orderBy: [{ status: "asc" }, { createdAt: "desc" }],
      },
    },
  });

  if (!project) notFound();

  const members = await prisma.workspaceMember.findMany({
    where: { workspaceId: workspace.id },
    include: {
      user: {
        select: { id: true, fullName: true, email: true },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  const now = new Date();
  const total = project.tasks.length;
  const done = project.tasks.filter((t) => t.status === "DONE").length;
  const inProgress = project.tasks.filter((t) => t.status === "IN_PROGRESS").length;
  const overdue = project.tasks.filter(
    (t) => t.status !== "DONE" && t.dueDate && new Date(t.dueDate) < now
  ).length;
  const pct = total === 0 ? 0 : Math.round((done / total) * 100);
  const canManage = role === "ADMIN";

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm mb-2" style={{ color: "var(--muted)" }}>
              <Link href="/projects" className="hover:underline" style={{ color: "var(--primary)" }}>
                Projects
              </Link>
              <span>/</span>
              <span>{project.name}</span>
            </div>
            <h1 className="text-2xl font-semibold">{project.name}</h1>
            {project.description ? (
              <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                {project.description}
              </p>
            ) : null}
            <p className="mt-2 text-xs" style={{ color: "var(--faint)" }}>
              Created by {project.createdBy.fullName || project.createdBy.email} ·{" "}
              {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </div>

          {/* Progress ring area */}
          <div className="flex flex-shrink-0 items-center gap-4 rounded-2xl p-4" style={{ background: "var(--surface)" }}>
            <div className="text-center">
              <p className="text-3xl font-bold tabular-nums" style={{ color: "var(--primary)" }}>
                {pct}%
              </p>
              <p className="text-xs" style={{ color: "var(--muted)" }}>complete</p>
            </div>
            <div className="space-y-1 text-sm">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: "var(--success)" }} />
                <span style={{ color: "var(--muted)" }}>{done} done</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full" style={{ background: "var(--primary)" }} />
                <span style={{ color: "var(--muted)" }}>{inProgress} in progress</span>
              </div>
              {overdue > 0 ? (
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full" style={{ background: "var(--danger)" }} />
                  <span style={{ color: "var(--danger)" }}>{overdue} overdue</span>
                </div>
              ) : null}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-5">
          <div className="mb-1 flex items-center justify-between text-xs" style={{ color: "var(--muted)" }}>
            <span>{total} tasks total</span>
            <span>{pct}% complete</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: "var(--surface-offset)" }}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${pct}%`, background: "var(--primary)" }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        {/* Task list */}
        <div className="space-y-4">
          {/* Create task form — admins only */}
          {canManage ? (
            <CreateTaskForm projectId={project.id} members={members} />
          ) : null}

          {/* Tasks */}
          <div className="card p-6">
            <h2 className="mb-5 text-xl font-semibold">Tasks</h2>

            {project.tasks.length ? (
              <div className="space-y-3">
                {project.tasks.map((task) => (
                  <TaskRow
                    key={task.id}
                    task={task}
                    canManage={canManage}
                    members={members}
                    currentUserId={user.id}
                  />
                ))}
              </div>
            ) : (
              <div
                className="rounded-2xl p-10 text-center"
                style={{ background: "var(--surface)" }}
              >
                <svg
                  className="mx-auto mb-3"
                  style={{ color: "var(--faint)" }}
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
                <p className="font-medium">No tasks yet</p>
                <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
                  {canManage
                    ? "Create the first task using the form above."
                    : "An admin will create tasks for this project."}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Right: project members */}
        <div className="card h-fit p-5">
          <h2 className="mb-4 font-semibold">Team</h2>
          <div className="space-y-2">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center gap-3 rounded-xl p-3"
                style={{ background: "var(--surface)" }}
              >
                <div
                  className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full text-sm font-bold"
                  style={{
                    background: "var(--primary)",
                    color: "var(--primary-foreground)",
                  }}
                >
                  {(m.user.fullName || m.user.email).charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">
                    {m.user.fullName || m.user.email}
                  </p>
                  <p className="truncate text-xs" style={{ color: "var(--muted)" }}>
                    {m.role}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}