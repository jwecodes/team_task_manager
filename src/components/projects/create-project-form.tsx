"use client";

import { useActionState } from "react";
import { createProject, type CreateProjectState } from "@/actions/project.actions";

const initialState: CreateProjectState = {};

export function CreateProjectForm() {
  const [state, formAction, pending] = useActionState(createProject, initialState);

  return (
    <form action={formAction} className="card space-y-5 p-6">
      <div>
        <h2 className="text-2xl font-semibold">Create project</h2>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Add a new project and start assigning work.
        </p>
      </div>

      <div className="space-y-2">
        <label htmlFor="name" className="text-sm text-[var(--muted)]">
          Project name
        </label>
        <input
          id="name"
          name="name"
          className="input"
          placeholder="Website redesign"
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
          className="input min-h-28 resize-none"
          placeholder="Short summary of the project"
        />
      </div>

      {state?.error ? (
        <p className="text-sm text-[var(--danger)]">{state.error}</p>
      ) : null}

      {state?.success ? (
        <p className="text-sm text-[var(--success)]">{state.success}</p>
      ) : null}

      <button type="submit" className="btn btn-primary w-full sm:w-auto" disabled={pending}>
        {pending ? "Creating..." : "Create project"}
      </button>
    </form>
  );
}