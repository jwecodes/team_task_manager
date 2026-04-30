import { prisma } from "@/lib/prisma";
import { requireWorkspaceAdmin } from "@/lib/workspace";
import { CreateInviteForm } from "@/components/team/create-invite-form";
import { CopyInviteButton } from "@/components/team/copy-invite-button";
import { ConfirmButton } from "@/components/ui/confirm-button";
import {
  removeWorkspaceMember,
  updateWorkspaceMemberRole,
} from "@/actions/member.actions";
import { revokeWorkspaceInvite } from "@/actions/team.actions";

export default async function TeamPage() {
  const { user, workspace } = await requireWorkspaceAdmin();

  const [members, invites] = await Promise.all([
    prisma.workspaceMember.findMany({
      where: {
        workspaceId: workspace.id,
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    }),
    prisma.workspaceInvite.findMany({
      where: {
        workspaceId: workspace.id,
        acceptedAt: null,
      },
      orderBy: {
        createdAt: "desc",
      },
    }),
  ]);

  const appUrl = process.env.APP_URL || "http://localhost:3000";

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h1 className="text-2xl font-semibold">Team management</h1>
        <p className="mt-2 text-[var(--muted)]">
          Invite teammates, manage roles, and review pending workspace access.
        </p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[420px_1fr]">
        <CreateInviteForm />

        <div className="card p-6">
          <h2 className="text-xl font-semibold">Workspace members</h2>

          <div className="mt-5 space-y-3">
            {members.length ? (
              members.map((member) => (
                <div
                  key={member.id}
                  className="rounded-2xl bg-[var(--surface)] p-4"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-medium">
                          {member.user.fullName || "Unnamed user"}
                        </p>
                        <span
                          className={`rounded-full px-2.5 py-1 text-[10px] ${
                            member.role === "ADMIN"
                              ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                              : "border border-[var(--border)] text-[var(--muted)]"
                          }`}
                        >
                          {member.role}
                        </span>
                      </div>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        {member.user.email}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <form
                        action={updateWorkspaceMemberRole}
                        className="flex items-center gap-2"
                      >
                        <input type="hidden" name="userId" value={member.user.id} />

                        <select
                          name="role"
                          defaultValue={member.role}
                          className="input min-w-36"
                          disabled={member.user.id === user.id}
                        >
                          <option value="MEMBER">Member</option>
                          <option value="ADMIN">Admin</option>
                        </select>

                        <button
                          type="submit"
                          className="btn btn-secondary"
                          disabled={member.user.id === user.id}
                        >
                          Save role
                        </button>
                      </form>

                      {member.user.id !== user.id ? (
                        <form action={removeWorkspaceMember}>
                          <input type="hidden" name="userId" value={member.user.id} />
                          <ConfirmButton
                            className="btn border border-[var(--border)] bg-transparent text-[var(--danger)]"
                            message="Remove this member from the workspace?"
                          >
                            Remove
                          </ConfirmButton>
                        </form>
                      ) : (
                        <div className="rounded-xl border border-[var(--border)] px-4 py-2 text-sm text-[var(--muted)]">
                          You
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="rounded-2xl bg-[var(--surface)] p-6 text-center">
                <p className="text-lg font-medium">No members yet</p>
                <p className="mt-2 text-sm text-[var(--muted)]">
                  Invite your first teammate to start collaborating.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h2 className="text-xl font-semibold">Pending invites</h2>

        <div className="mt-5 space-y-3">
          {invites.length ? (
            invites.map((invite) => {
              const inviteLink = `${appUrl}/onboarding?invite=${invite.token}`;

              return (
                <div
                  key={invite.id}
                  className="rounded-2xl bg-[var(--surface)] p-4"
                >
                  <div className="flex flex-col gap-4">
                    <div>
                      <p className="font-medium">{invite.email}</p>
                      <p className="mt-1 text-sm text-[var(--muted)]">
                        Expires {new Date(invite.expiresAt).toLocaleDateString()}
                      </p>
                    </div>

                    <code className="block overflow-x-auto rounded-xl bg-[var(--background)] px-3 py-2 text-sm">
                      {inviteLink}
                    </code>

                    <div className="flex flex-wrap gap-3">
                      <CopyInviteButton value={inviteLink} />

                      <form action={revokeWorkspaceInvite}>
                        <input type="hidden" name="inviteId" value={invite.id} />
                        <ConfirmButton
                          className="btn border border-[var(--border)] bg-transparent text-[var(--danger)]"
                          message="Revoke this invite link?"
                        >
                          Revoke invite
                        </ConfirmButton>
                      </form>
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="rounded-2xl bg-[var(--surface)] p-6 text-center">
              <p className="text-lg font-medium">No pending invites</p>
              <p className="mt-2 text-sm text-[var(--muted)]">
                New workspace invites will appear here until they are accepted.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}