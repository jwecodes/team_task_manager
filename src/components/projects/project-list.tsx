import Link from "next/link";

type ProjectListItem = {
  id: string;
  name: string;
  description: string | null;
  createdAt: Date;
  currentUserRole: "ADMIN" | "MEMBER";
  memberCount: number;
  _count: {
    tasks: number;
  };
};

type Props = {
  projects: ProjectListItem[];
};

export function ProjectList({ projects }: Props) {
  if (!projects.length) {
    return (
      <div className="card p-6">
        <h2 className="text-xl font-semibold">Workspace projects</h2>
        <p className="mt-2 text-[var(--muted)]">
          No projects yet. Create your first project to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      {projects.map((project) => {
        const isAdmin = project.currentUserRole === "ADMIN";

        return (
          <Link
            key={project.id}
            href={`/projects/${project.id}`}
            className="card block p-6 transition hover:border-[var(--primary)]"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="text-xl font-semibold">{project.name}</h3>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  {project.description || "No description added yet."}
                </p>
              </div>

              <span
                className={`rounded-full px-3 py-1 text-xs ${
                  isAdmin
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                    : "border border-[var(--border)] text-[var(--muted)]"
                }`}
              >
                {isAdmin ? "Admin" : "Member"}
              </span>
            </div>

            <div className="mt-4 text-xs text-[var(--muted)]">
              Created {new Date(project.createdAt).toLocaleDateString()}
            </div>

            <div className="mt-6 grid grid-cols-1 gap-3">
              <div className="rounded-2xl bg-[var(--surface)] p-4">
                <p className="text-xs uppercase tracking-[0.18em] text-[var(--muted)]">
                  Tasks
                </p>
                <p className="mt-2 text-2xl font-semibold">{project._count.tasks}</p>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}