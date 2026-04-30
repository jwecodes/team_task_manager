import Link from "next/link";
import { requireWorkspace, getUserWorkspaces } from "@/lib/workspace";
import { WorkspaceSwitcher } from "./workspace-switcher";

const navLinks = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <rect x="3" y="3" width="7" height="7" />
        <rect x="14" y="3" width="7" height="7" />
        <rect x="14" y="14" width="7" height="7" />
        <rect x="3" y="14" width="7" height="7" />
      </svg>
    ),
  },
  {
    href: "/projects",
    label: "Projects",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M2 7a2 2 0 0 1 2-2h4l2 3h9a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2Z" />
      </svg>
    ),
  },
  {
    href: "/tasks",
    label: "Tasks",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M9 11l3 3 8-8" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
  },
  {
    href: "/team",
    label: "Team",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    adminOnly: true,
  },
  {
    href: "/settings",
    label: "Settings",
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
      </svg>
    ),
    adminOnly: true,
  },
];

export async function Sidebar() {
  const { user, workspace, role } = await requireWorkspace();

  const memberships = await getUserWorkspaces(user.id);

  const workspaceOptions = memberships.map((m) => ({
    workspaceId: m.workspace.id,
    workspaceName: m.workspace.name,
    role: m.role,
  }));

  const currentWorkspace = {
    workspaceId: workspace.id,
    workspaceName: workspace.name,
    role,
  };

  const visibleLinks = navLinks.filter(
    (link) => !link.adminOnly || role === "ADMIN"
  );

  return (
    <>
      {/* Mobile: top bar */}
      <div className="flex items-center justify-between border-b border-[var(--border)] px-4 py-4 md:hidden">
        <span className="font-semibold">{workspace.name}</span>
        <div className="flex items-center gap-3">
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[var(--muted)] transition hover:text-[var(--foreground)]"
            >
              {link.icon}
            </Link>
          ))}
        </div>
      </div>

      {/* Desktop: sidebar */}
      <aside className="hidden w-64 flex-shrink-0 flex-col border-r border-[var(--border)] bg-[var(--background)] md:flex">
        <div className="p-4">
          {/* Logo */}
          <div className="mb-6 flex items-center gap-3 px-2">
            <svg
              width="28"
              height="28"
              viewBox="0 0 32 32"
              fill="none"
              aria-label="ProjectHub"
            >
              <rect width="32" height="32" rx="8" fill="var(--primary)" />
              <rect x="8" y="8" width="7" height="7" rx="2" fill="var(--primary-foreground)" />
              <rect x="17" y="8" width="7" height="7" rx="2" fill="var(--primary-foreground)" opacity="0.6" />
              <rect x="8" y="17" width="7" height="7" rx="2" fill="var(--primary-foreground)" opacity="0.6" />
              <rect x="17" y="17" width="7" height="7" rx="2" fill="var(--primary-foreground)" />
            </svg>
            <span className="text-lg font-bold tracking-tight">ProjectHub</span>
          </div>

          {/* Workspace switcher */}
          <WorkspaceSwitcher
            current={currentWorkspace}
            all={workspaceOptions}
          />
        </div>

        {/* Nav links */}
        <nav className="flex-1 space-y-1 px-4 py-2">
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
        </nav>

        {/* User + sign out */}
        <div className="border-t border-[var(--border)] p-4">
          <div className="mb-3 flex items-center gap-3 rounded-2xl bg-[var(--surface)] px-4 py-3">
            <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[var(--primary)] text-sm font-semibold text-[var(--primary-foreground)]">
              {(user.fullName || user.email || "U").charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">
                {user.fullName || "User"}
              </p>
              <p className="truncate text-xs text-[var(--muted)]">
                {user.email}
              </p>
            </div>
          </div>

          <form action="/auth/signout" method="post">
            <button
              type="submit"
              className="btn w-full border border-[var(--border)] bg-transparent text-sm text-[var(--muted)] hover:text-[var(--foreground)]"
            >
              Sign out
            </button>
          </form>
        </div>
      </aside>
    </>
  );
}