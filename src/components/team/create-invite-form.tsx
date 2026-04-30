"use client";

import { useActionState } from "react";
import {
  createWorkspaceInvite,
  type TeamActionState,
} from "@/actions/team.actions";
import { CopyInviteButton } from "./copy-invite-button";

const initialState: TeamActionState = {};

export function CreateInviteForm() {
  const [state, formAction, pending] = useActionState(
    createWorkspaceInvite,
    initialState
  );

  return (
    <form action={formAction} className="card space-y-4 p-6">
      <div>
        <h2 className="text-xl font-semibold">Invite member</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Create a shareable invite link for a teammate.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="email" className="text-sm text-[var(--muted)]">
          Teammate email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          className="input"
          placeholder="member@example.com"
          required
        />
      </div>

      {state?.error ? (
        <div className="rounded-2xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-4">
          <p className="text-sm text-[var(--danger)]">{state.error}</p>
        </div>
      ) : null}

      {state?.success ? (
        <div className="space-y-3 rounded-2xl bg-[var(--surface)] p-4">
          <p className="text-sm text-emerald-300">{state.success}</p>

          {state.inviteLink ? (
            <div className="space-y-2">
              <p className="text-xs text-[var(--muted)]">Invite link</p>
              <code className="block overflow-x-auto rounded-xl bg-[var(--background)] px-3 py-2 text-sm">
                {state.inviteLink}
              </code>
              <CopyInviteButton value={state.inviteLink} />
            </div>
          ) : null}
        </div>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Creating..." : "Create invite"}
      </button>
    </form>
  );
}