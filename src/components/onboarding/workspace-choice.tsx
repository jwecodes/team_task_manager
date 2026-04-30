import { CreateWorkspaceForm } from "./create-workspace-form";
import { JoinWorkspaceForm } from "./join-workspace-form";

export function WorkspaceChoice({ inviteToken = "" }: { inviteToken?: string }) {
  return (
    <div className="min-h-screen bg-[var(--background)] px-6 py-10 text-[var(--foreground)]">
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-2">
        <div className="card p-8">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
            New workspace
          </p>
          <h1 className="mt-3 text-3xl font-semibold">Create my workspace</h1>
          <p className="mt-3 text-[var(--muted)]">
            Start a new workspace and become its first admin.
          </p>

          <div className="mt-6">
            <CreateWorkspaceForm />
          </div>
        </div>

        <div className="card p-8">
          <p className="text-sm uppercase tracking-[0.2em] text-[var(--muted)]">
            Existing workspace
          </p>
          <h2 className="mt-3 text-3xl font-semibold">Join a workspace</h2>
          <p className="mt-3 text-[var(--muted)]">
            Use an invite token from your admin to join an existing workspace.
          </p>

          <div className="mt-6">
            <JoinWorkspaceForm inviteToken={inviteToken} />
          </div>
        </div>
      </div>
    </div>
  );
}