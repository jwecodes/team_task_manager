"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/workspace";
import { getCurrentUserRecord } from "@/lib/current-user";

export type TaskActionState = {
  error?: string;
  success?: string;
};

export async function createTask(
  prevState: TaskActionState,
  formData: FormData
): Promise<TaskActionState> {
  const { workspace } = await requireWorkspace();
  const user = await getCurrentUserRecord();

  const projectId = String(formData.get("projectId") || "");
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const status = String(formData.get("status") || "TODO");
  const assignedToId = String(formData.get("assignedToId") || "");
  const dueDate = String(formData.get("dueDate") || "");

  if (!title) return { error: "Title is required" };
  if (!projectId) return { error: "Project is required" };

  const project = await prisma.project.findFirst({
    where: { id: projectId, workspaceId: workspace.id },
  });

  if (!project) return { error: "Project not found" };

  await prisma.task.create({
    data: {
      title,
      description: description || null,
      status: status as "TODO" | "IN_PROGRESS" | "DONE",
      assignedToId: assignedToId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
      projectId,
      createdById: user.id,
    },
  });

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");

  return { success: "Task created successfully" };
}

export async function updateTask(
  prevState: TaskActionState,
  formData: FormData
): Promise<TaskActionState> {
  const { workspace } = await requireWorkspace();

  const taskId = String(formData.get("taskId") || "");
  const title = String(formData.get("title") || "").trim();
  const description = String(formData.get("description") || "").trim();
  const status = String(formData.get("status") || "");
  const assignedToId = String(formData.get("assignedToId") || "");
  const dueDate = String(formData.get("dueDate") || "");

  if (!taskId || !title) return { error: "Task ID and title are required" };

  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { workspaceId: workspace.id } },
    select: { id: true, projectId: true },
  });

  if (!task) return { error: "Task not found" };

  await prisma.task.update({
    where: { id: taskId },
    data: {
      title,
      description: description || null,
      status: status as "TODO" | "IN_PROGRESS" | "DONE",
      assignedToId: assignedToId || null,
      dueDate: dueDate ? new Date(dueDate) : null,
    },
  });

  revalidatePath(`/projects/${task.projectId}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");

  return { success: "Task updated successfully" };
}

export async function updateTaskStatus(formData: FormData) {
  const { workspace } = await requireWorkspace();

  const taskId = String(formData.get("taskId") || "");
  const status = String(formData.get("status") || "");

  if (!taskId || !["TODO", "IN_PROGRESS", "DONE"].includes(status)) return;

  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { workspaceId: workspace.id } },
    select: { id: true, projectId: true },
  });

  if (!task) return;

  await prisma.task.update({
    where: { id: taskId },
    data: { status: status as "TODO" | "IN_PROGRESS" | "DONE" },
  });

  revalidatePath(`/projects/${task.projectId}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}

export async function deleteTask(formData: FormData) {
  const { workspace } = await requireWorkspace();

  const taskId = String(formData.get("taskId") || "");

  if (!taskId) return;

  const task = await prisma.task.findFirst({
    where: { id: taskId, project: { workspaceId: workspace.id } },
    select: { id: true, projectId: true },
  });

  if (!task) return;

  await prisma.task.delete({ where: { id: taskId } });

  revalidatePath(`/projects/${task.projectId}`);
  revalidatePath("/tasks");
  revalidatePath("/dashboard");
}