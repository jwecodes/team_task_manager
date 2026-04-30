"use client";

import { useActionState } from "react";
import {
  updateProject,
  type CreateProjectState,
} from "@/actions/project.actions";

const initialState: CreateProjectState = {};

export function ProjectSettingsForm({
  projectId,
  name,
  description,
}: {
  projectId: string;
  name: string;
  description: string | null;
}) {
  const [state, formAction, pending] = useActionState(
    updateProject,
    initialState
  );

  return (
    <form action={formAction} className="card space-y-4 p-6">
      <input type="hidden" name="projectId" value={projectId} />

      <div>
        <h2 className="text-xl font-semibold">Project settings</h2>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Update project details.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="name" className="text-sm text-[var(--muted)]">
          Project name
        </label>
        <input
          id="name"
          name="name"
          defaultValue={name}
          className="input"
          required
        />
      </div>

      <div className="space-y-2">
        <label htmlFor="description" className="text-sm text-[var(--muted)]">
          Description
        </label>
        <textarea
          id="description"
          name="description"
          defaultValue={description || ""}
          className="input min-h-28 resize-none"
        />
      </div>

      {state?.error ? (
        <p className="text-sm text-[var(--danger)]">{state.error}</p>
      ) : null}

      {state?.success ? (
        <p className="text-sm text-[var(--success)]">{state.success}</p>
      ) : null}

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={pending}>
        {pending ? "Saving..." : "Save changes"}
      </button>
    </form>
  );
}