import { requireWorkspace } from "@/lib/workspace";

export async function Header() {
  const { user, workspace, role } = await requireWorkspace();

  return (
    <header className="border-b border-[var(--border)] bg-[var(--background)]/80 px-6 py-4 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-[var(--muted)]">Current workspace</p>
          <h1 className="text-lg font-semibold">{workspace.name}</h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span
            className={`rounded-full px-3 py-1 text-xs ${
              role === "ADMIN"
                ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                : "border border-[var(--border)] text-[var(--muted)]"
            }`}
          >
            {role}
          </span>

          <div className="rounded-full bg-[var(--surface)] px-4 py-2 text-sm">
            {user.fullName || user.email}
          </div>

          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="btn border border-[var(--border)] bg-transparent text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              Sign out
            </button>
          </form>
        </div>
      </div>
    </header>
  );
}