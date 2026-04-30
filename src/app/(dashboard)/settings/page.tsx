"use client";

import { useActionState } from "react";
import { updateWorkspaceName, deleteWorkspace, type WorkspaceActionState } from "@/actions/workspace.actions";
import { ConfirmButton } from "@/components/ui/confirm-button";

const initialState: WorkspaceActionState = {};

export default function SettingsPage() {
  const [state, formAction, pending] = useActionState(
    updateWorkspaceName,
    initialState
  );

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <h1 className="text-2xl font-semibold">Workspace settings</h1>
        <p className="mt-2 text-[var(--muted)]">
          Manage your workspace name and preferences.
        </p>
      </div>

      <form action={formAction} className="card space-y-4 p-6">
        <h2 className="text-xl font-semibold">Rename workspace</h2>

        <div className="space-y-2">
          <label htmlFor="name" className="text-sm text-[var(--muted)]">
            Workspace name
          </label>
          <input
            id="name"
            name="name"
            className="input"
            placeholder="My workspace"
            required
          />
        </div>

        {state?.error ? (
          <div className="rounded-2xl border border-[var(--danger)]/20 bg-[var(--danger)]/5 p-4">
            <p className="text-sm text-[var(--danger)]">{state.error}</p>
          </div>
        ) : null}

        {state?.success ? (
          <div className="rounded-2xl bg-[var(--surface)] p-4">
            <p className="text-sm text-emerald-300">{state.success}</p>
          </div>
        ) : null}

        <button type="submit" className="btn btn-primary" disabled={pending}>
          {pending ? "Saving..." : "Save changes"}
        </button>
      </form>

      <form action={deleteWorkspace} className="card space-y-4 p-6">
        <h2 className="text-xl font-semibold text-[var(--danger)]">
          Danger zone
        </h2>
        <p className="text-sm text-[var(--muted)]">
          Permanently delete this workspace, all its projects, and tasks. This
          cannot be undone.
        </p>
        <ConfirmButton
          className="btn border border-[var(--border)] bg-transparent text-[var(--danger)]"
          message="This will permanently delete the workspace and all its data. Are you absolutely sure?"
        >
          Delete workspace
        </ConfirmButton>
      </form>
    </div>
  );
}