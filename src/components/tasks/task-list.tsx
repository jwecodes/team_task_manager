import { deleteTask, updateTaskStatus } from "@/actions/task.actions";
import { getTaskStatusMeta } from "@/lib/task-ui";
import { EditTaskForm } from "./edit-task-form";
import { ConfirmButton } from "@/components/ui/confirm-button";

type Assignee = {
  user: {
    id: string;
    fullName: string | null;
    email: string;
  };
};

type TaskItem = {
  id: string;
  title: string;
  description: string | null;
  status: "TODO" | "IN_PROGRESS" | "DONE";
  dueDate: Date | null;
  assignedToId: string | null;
  assignedTo: {
    fullName: string | null;
    email: string;
  } | null;
};

export function TaskList({
  tasks,
  canManage,
  assignees = [],
}: {
  tasks: TaskItem[];
  canManage: boolean;
  assignees?: Assignee[];
}) {
  if (!tasks.length) {
    return (
      <div className="card p-6">
        <h2 className="text-xl font-semibold">Tasks</h2>
        <div className="mt-5 rounded-2xl bg-[var(--surface)] p-6 text-center">
          <p className="text-lg font-medium">No tasks yet</p>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Create the first task for this project to start tracking work.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-6">
      <h2 className="text-xl font-semibold">Tasks</h2>

      <div className="mt-5 space-y-4">
        {tasks.map((task) => {
          const statusMeta = getTaskStatusMeta(task.status, task.dueDate);
          const isOverdue =
            !!task.dueDate &&
            task.status !== "DONE" &&
            new Date(task.dueDate) < new Date();

          return (
            <div
              key={task.id}
              className={`rounded-2xl p-4 ${
                isOverdue
                  ? "border border-[var(--danger)]/25 bg-[var(--danger)]/5"
                  : "bg-[var(--surface)]"
              }`}
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-semibold">{task.title}</h3>
                    <span className={`rounded-full px-3 py-1 text-xs ${statusMeta.className}`}>
                      {statusMeta.label}
                    </span>
                  </div>

                  <p className="mt-2 text-sm text-[var(--muted)]">
                    {task.description || "No description"}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full border border-[var(--border)] px-3 py-1 text-[var(--muted)]">
                      {task.assignedTo?.fullName || task.assignedTo?.email || "Unassigned"}
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 ${
                        isOverdue
                          ? "border border-[var(--danger)]/25 text-[var(--danger)]"
                          : "border border-[var(--border)] text-[var(--muted)]"
                      }`}
                    >
                      {task.dueDate
                        ? `Due ${new Date(task.dueDate).toLocaleDateString()}`
                        : "No due date"}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <form action={updateTaskStatus} className="flex items-center gap-2">
                    <input type="hidden" name="taskId" value={task.id} />
                    <select name="status" defaultValue={task.status} className="input min-w-36">
                      <option value="TODO">To do</option>
                      <option value="IN_PROGRESS">In progress</option>
                      <option value="DONE">Done</option>
                    </select>
                    <button type="submit" className="btn btn-secondary">Save</button>
                  </form>

                  <div className="flex gap-2">
                    <EditTaskForm task={task} assignees={assignees} />

                    {canManage ? (
                      <form action={deleteTask} className="flex-1">
                        <input type="hidden" name="taskId" value={task.id} />
                        <ConfirmButton
                          className="btn w-full border border-[var(--border)] bg-transparent text-[var(--danger)]"
                          message="Delete this task permanently?"
                        >
                          Delete
                        </ConfirmButton>
                      </form>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}