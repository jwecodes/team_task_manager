import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/workspace";
import { CreateProjectForm } from "@/components/projects/create-project-form";

export default async function ProjectsPage() {
  const { workspace, role } = await requireWorkspace();

  const projects = await prisma.project.findMany({
    where: { workspaceId: workspace.id },
    include: {
      tasks: {
        select: { id: true, status: true, dueDate: true },
      },
      createdBy: {
        select: { fullName: true, email: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="card flex-1 p-6">
          <h1 className="text-2xl font-semibold">Projects</h1>
          <p className="mt-1 text-[var(--muted)]">
            {projects.length} project{projects.length !== 1 ? "s" : ""} in {workspace.name}
          </p>
        </div>
      </div>

      {role === "ADMIN" ? <CreateProjectForm /> : null}

      {projects.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {projects.map((project) => {
            const total = project.tasks.length;
            const done = project.tasks.filter((t) => t.status === "DONE").length;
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
                className="card flex flex-col gap-3 p-5 transition hover:bg-[var(--surface-offset)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="truncate font-semibold">{project.name}</h2>
                    {project.description ? (
                      <p className="mt-0.5 line-clamp-2 text-sm text-[var(--muted)]">
                        {project.description}
                      </p>
                    ) : null}
                  </div>
                  {overdueCount > 0 ? (
                    <span className="flex-shrink-0 rounded-full bg-[var(--danger)]/10 px-2.5 py-1 text-[10px] text-[var(--danger)]">
                      {overdueCount} overdue
                    </span>
                  ) : pct === 100 && total > 0 ? (
                    <span className="flex-shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[10px] text-emerald-400">
                      Complete
                    </span>
                  ) : null}
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between text-xs text-[var(--muted)]">
                    <span>{total} tasks</span>
                    <span className="font-semibold text-[var(--primary)]">{pct}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-offset)]">
                    <div
                      className="h-full rounded-full bg-[var(--primary)] transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs text-[var(--muted)]">
                  <span>
                    Created by {project.createdBy.fullName || project.createdBy.email}
                  </span>
                  <span>
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="card p-10 text-center">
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
            {role === "ADMIN"
              ? "Create your first project above to start assigning tasks."
              : "Ask an admin to create a project for this workspace."}
          </p>
        </div>
      )}
    </div>
  );
}