"use client";

import { useActionState } from "react";
import {
  createWorkspace,
  type WorkspaceActionState,
} from "@/actions/workspace.actions";

const initialState: WorkspaceActionState = {};

export function CreateWorkspaceForm() {
  const [state, formAction, pending] = useActionState(
    createWorkspace,
    initialState
  );

  return (
    <form action={formAction} className="space-y-4">
      <div className="space-y-2">
        <label htmlFor="name" className="text-sm text-[var(--muted)]">
          Workspace name
        </label>
        <input
          id="name"
          name="name"
          className="input"
          placeholder="Acme Studio"
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="slug" className="text-sm text-[var(--muted)]">
          Workspace slug
        </label>
        <input
          id="slug"
          name="slug"
          className="input"
          placeholder="acme-studio"
          required
        />
      </div>

      {state?.error ? (
        <p className="text-sm text-[var(--danger)]">{state.error}</p>
      ) : null}

      <button type="submit" className="btn btn-primary w-full" disabled={pending}>
        {pending ? "Creating..." : "Create workspace"}
      </button>
    </form>
  );
}