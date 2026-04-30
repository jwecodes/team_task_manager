"use client";

import { useActionState, useRef, useEffect } from "react";
import { createTask, type TaskActionState } from "@/actions/task.actions";

type Member = {
  user: {
    id: string;
    fullName: string | null;
    email: string;
  };
};

type Props = {
  projectId: string;
  members: Member[];
};

const initialState: TaskActionState = {};

export function CreateTaskForm({ projectId, members }: Props) {
  const [state, formAction, pending] = useActionState(createTask, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state?.success) {
      formRef.current?.reset();
    }
  }, [state?.success]);

  return (
    <form ref={formRef} action={formAction} className="card p-6 space-y-4">
      <h2 className="text-xl font-semibold">Create task</h2>

      <input type="hidden" name="projectId" value={projectId} />

      {/* Title */}
      <div className="space-y-2">
        <label className="text-sm" style={{ color: "var(--muted)" }}>
          Title <span style={{ color: "var(--danger)" }}>*</span>
        </label>
        <input
          name="title"
          className="input"
          placeholder="Task title"
          required
        />
      </div>

      {/* Description */}
      <div className="space-y-2">
        <label className="text-sm" style={{ color: "var(--muted)" }}>
          Description
        </label>
        <textarea
          name="description"
          className="input"
          style={{ minHeight: "80px", resize: "none" }}
          placeholder="Optional description"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {/* Assignee */}
        <div className="space-y-2">
          <label className="text-sm" style={{ color: "var(--muted)" }}>
            Assign to
          </label>
          <select name="assignedToId" className="input">
            <option value="">Unassigned</option>
            {members.map((m) => (
              <option key={m.user.id} value={m.user.id}>
                {m.user.fullName || m.user.email}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div className="space-y-2">
          <label className="text-sm" style={{ color: "var(--muted)" }}>
            Status
          </label>
          <select name="status" className="input" defaultValue="TODO">
            <option value="TODO">To do</option>
            <option value="IN_PROGRESS">In progress</option>
            <option value="DONE">Done</option>
          </select>
        </div>

        {/* Due date */}
        <div className="space-y-2">
          <label className="text-sm" style={{ color: "var(--muted)" }}>
            Due date
          </label>
          <input type="date" name="dueDate" className="input" />
        </div>
      </div>

      {state?.error ? (
        <p className="text-sm" style={{ color: "var(--danger)" }}>
          {state.error}
        </p>
      ) : null}
      {state?.success ? (
        <p className="text-sm" style={{ color: "var(--success)" }}>
          {state.success}
        </p>
      ) : null}

      <button
        type="submit"
        className="btn btn-primary w-full"
        disabled={pending}
      >
        {pending ? "Creating..." : "Create task"}
      </button>
    </form>
  );
}