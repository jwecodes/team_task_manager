"use client";

import { useActionState, useState } from "react";
import { updateTask, type TaskActionState } from "@/actions/task.actions";

type Assignee = {
  user: {
    id: string;
    fullName: string | null;
    email: string;
  };
};

type Props = {
  task: {
    id: string;
    title: string;
    description: string | null;
    status: "TODO" | "IN_PROGRESS" | "DONE";
    dueDate: Date | null;
    assignedToId: string | null;
  };
  assignees: Assignee[];
};

const initialState: TaskActionState = {};

export function EditTaskForm({ task, assignees }: Props) {
  const [open, setOpen] = useState(false);
  const [state, formAction, pending] = useActionState(updateTask, initialState);

  if (state?.success && open) {
    setOpen(false);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-secondary text-sm"
      >
        Edit
      </button>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />

          <div className="relative w-full max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--background)] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Edit task</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-[var(--muted)] transition hover:text-[var(--foreground)]"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <form action={formAction} className="space-y-4">
              <input type="hidden" name="taskId" value={task.id} />

              <div className="space-y-2">
                <label className="text-sm text-[var(--muted)]">Title</label>
                <input
                  name="title"
                  className="input"
                  defaultValue={task.title}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm text-[var(--muted)]">Description</label>
                <textarea
                  name="description"
                  className="input min-h-24 resize-none"
                  defaultValue={task.description || ""}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <label className="text-sm text-[var(--muted)]">Status</label>
                  <select
                    name="status"
                    className="input"
                    defaultValue={task.status}
                  >
                    <option value="TODO">To do</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm text-[var(--muted)]">Due date</label>
                  <input
                    type="date"
                    name="dueDate"
                    className="input"
                    defaultValue={
                      task.dueDate
                        ? new Date(task.dueDate).toISOString().split("T")[0]
                        : ""
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm text-[var(--muted)]">Assignee</label>
                <select
                  name="assignedToId"
                  className="input"
                  defaultValue={task.assignedToId || ""}
                >
                  <option value="">Unassigned</option>
                  {assignees.map((a) => (
                    <option key={a.user.id} value={a.user.id}>
                      {a.user.fullName || a.user.email}
                    </option>
                  ))}
                </select>
              </div>

              {state?.error ? (
                <p className="text-sm text-[var(--danger)]">{state.error}</p>
              ) : null}

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  className="btn btn-primary flex-1"
                  disabled={pending}
                >
                  {pending ? "Saving..." : "Save changes"}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="btn border border-[var(--border)] bg-transparent"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}