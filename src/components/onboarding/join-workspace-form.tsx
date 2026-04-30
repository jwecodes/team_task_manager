"use client";

import { useActionState } from "react";
import {
  joinWorkspace,
  type WorkspaceActionState,
} from "@/actions/workspace.actions";

const initialState: WorkspaceActionState = {};

export function JoinWorkspaceForm({
  inviteToken = "",
}: {
  inviteToken?: string;
}) {
  const [state, formAction, pending] = useActionState(
    joinWorkspace,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="token" className="text-sm text-[var(--muted)]">
          Invite code
        </label>
        <input
          id="token"
          name="token"
          className="input"
          placeholder="Paste your invite token"
          defaultValue={inviteToken}
          required
        />
      </div>

      {state?.error ? (
        <p className="text-sm text-[var(--danger)]">{state.error}</p>
      ) : null}

      <button type="submit" className="btn btn-secondary w-full" disabled={pending}>
        {pending ? "Joining..." : "Join workspace"}
      </button>
    </form>
  );
}