"use client";

import { useState, useTransition } from "react";
import { updateTask, deleteTask, updateTaskStatus, type TaskActionState } from "@/actions/task.actions";
import { useActionState } from "react";
import { ConfirmButton } from "@/components/ui/confirm-button";

type Member = {
  user: {
    id: string;
    fullName: string | null;
    email: string;
  };
};

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  dueDate: Date | null;
  assignedToId: string | null;
  assignedTo: {
    id: string;
    fullName: string | null;
    email: string;
  } | null;
  createdBy: {
    fullName: string | null;
    email: string;
  };
};

type Props = {
  task: Task;
  canManage: boolean;
  members: Member[];
  currentUserId: string;
};

const initialState: TaskActionState = {};

export function TaskRow({ task, canManage, members }: Props) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, pending] = useActionState(updateTask, initialState);

  if (state?.success && editing) {
    setEditing(false);
  }

  const now = new Date();
  const isOverdue =
    task.status !== "DONE" && task.dueDate && new Date(task.dueDate) < now;

  const statusColors: Record<string, { bg: string; color: string }> = {
    DONE: { bg: "color-mix(in srgb, var(--success) 12%, transparent)", color: "var(--success)" },
    IN_PROGRESS: { bg: "color-mix(in srgb, var(--primary) 12%, transparent)", color: "var(--primary)" },
    TODO: { bg: "var(--surface-2)", color: "var(--muted)" },
  };
  const badge = statusColors[task.status];

  if (editing) {
    return (
      <div
        className="rounded-2xl p-4"
        style={{
          background: "var(--surface-2)",
          border: "1px solid var(--primary)",
        }}
      >
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="taskId" value={task.id} />

          <input
            name="title"
            className="input"
            defaultValue={task.title}
            required
          />
          <textarea
            name="description"
            className="input"
            style={{ minHeight: "70px", resize: "none" }}
            defaultValue={task.description || ""}
            placeholder="Description"
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <select name="status" className="input" defaultValue={task.status}>
              <option value="TODO">To do</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="DONE">Done</option>
            </select>

            <select
              name="assignedToId"
              className="input"
              defaultValue={task.assignedToId || ""}
            >
              <option value="">Unassigned</option>
              {members.map((m) => (
                <option key={m.user.id} value={m.user.id}>
                  {m.user.fullName || m.user.email}
                </option>
              ))}
            </select>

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

          {state?.error ? (
            <p className="text-sm" style={{ color: "var(--danger)" }}>
              {state.error}
            </p>
          ) : null}

          <div className="flex gap-2">
            <button
              type="submit"
              className="btn btn-primary flex-1"
              disabled={pending}
            >
              {pending ? "Saving..." : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl p-4 transition"
      style={{
        background: isOverdue
          ? "color-mix(in srgb, var(--danger) 8%, transparent)"
          : "var(--surface)",
        border: isOverdue
          ? "1px solid color-mix(in srgb, var(--danger) 25%, transparent)"
          : "1px solid transparent",
      }}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium">{task.title}</p>
            {isOverdue ? (
              <span
                className="rounded-full px-2 py-0.5 text-[10px] font-semibold"
                style={{
                  background: "color-mix(in srgb, var(--danger) 12%, transparent)",
                  color: "var(--danger)",
                }}
              >
                OVERDUE
              </span>
            ) : null}
          </div>

          {task.description ? (
            <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
              {task.description}
            </p>
          ) : null}

          <div
            className="mt-2 flex flex-wrap gap-3 text-xs"
            style={{ color: "var(--faint)" }}
          >
            <span>
              {task.assignedTo?.fullName || task.assignedTo?.email || "Unassigned"}
            </span>
            {task.dueDate ? (
              <>
                <span>·</span>
                <span style={isOverdue ? { color: "var(--danger)" } : {}}>
                  Due {new Date(task.dueDate).toLocaleDateString()}
                </span>
              </>
            ) : null}
            <span>·</span>
            <span>by {task.createdBy.fullName || task.createdBy.email}</span>
          </div>
        </div>

        <div className="flex flex-shrink-0 flex-wrap items-center gap-2">
          {/* Inline status quick-update */}
          <form action={updateTaskStatus} className="flex items-center gap-1.5">
            <input type="hidden" name="taskId" value={task.id} />
            <select
              name="status"
              className="input text-xs"
              style={{ width: "auto", padding: "0.4rem 0.7rem" }}
              defaultValue={task.status}
              onChange={(e) => {
                const form = e.target.closest("form") as HTMLFormElement;
                form?.requestSubmit();
              }}
            >
              <option value="TODO">To do</option>
              <option value="IN_PROGRESS">In progress</option>
              <option value="DONE">Done</option>
            </select>
          </form>

          <span
            className="rounded-full px-3 py-1 text-xs font-medium"
            style={{ background: badge.bg, color: badge.color }}
          >
            {task.status === "IN_PROGRESS"
              ? "In progress"
              : task.status === "DONE"
              ? "Done"
              : "To do"}
          </span>

          {canManage ? (
            <>
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="btn btn-secondary text-xs"
                style={{ padding: "0.4rem 0.8rem" }}
              >
                Edit
              </button>
              <form action={deleteTask}>
                <input type="hidden" name="taskId" value={task.id} />
                <ConfirmButton
                  className="btn text-xs"
                  style={{
                    padding: "0.4rem 0.8rem",
                    background: "transparent",
                    border: "1px solid var(--border)",
                    color: "var(--danger)",
                  }}
                  message="Delete this task permanently?"
                >
                  Delete
                </ConfirmButton>
              </form>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}