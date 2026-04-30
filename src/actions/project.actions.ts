"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireWorkspace } from "@/lib/workspace";
import { createProjectSchema } from "@/lib/validations/project";
import { deleteProjectSchema, updateProjectSchema } from "@/lib/validations/task";

export type CreateProjectState = {
  error?: string;
  success?: string;
};

export async function createProject(
  prevState: CreateProjectState,
  formData: FormData
): Promise<CreateProjectState> {
  const { user, workspace } = await requireWorkspace();

  const parsed = createProjectSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Invalid form data",
    };
  }

  const { name, description } = parsed.data;

  await prisma.project.create({
    data: {
      name,
      description,
      workspaceId: workspace.id,
      createdById: user.id,
    },
  });

  revalidatePath("/projects");
  revalidatePath("/dashboard");

  return {
    success: "Project created successfully",
  };
}

export async function updateProject(
  prevState: CreateProjectState,
  formData: FormData
): Promise<CreateProjectState> {
  const { workspace, role } = await requireWorkspace();

  if (role !== "ADMIN") {
    return { error: "Only admins can edit projects" };
  }

  const parsed = updateProjectSchema.safeParse({
    projectId: formData.get("projectId"),
    name: formData.get("name"),
    description: formData.get("description") || undefined,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || "Invalid form data",
    };
  }

  const { projectId, name, description } = parsed.data;

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      workspaceId: workspace.id,
    },
  });

  if (!project) {
    return { error: "Project not found" };
  }

  await prisma.project.update({
    where: { id: projectId },
    data: {
      name,
      description,
    },
  });

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/projects");
  revalidatePath("/dashboard");

  return {
    success: "Project updated successfully",
  };
}

export async function deleteProject(formData: FormData) {
  const { workspace, role } = await requireWorkspace();

  if (role !== "ADMIN") {
    return;
  }

  const parsed = deleteProjectSchema.safeParse({
    projectId: formData.get("projectId"),
  });

  if (!parsed.success) return;

  const { projectId } = parsed.data;

  const project = await prisma.project.findFirst({
    where: {
      id: projectId,
      workspaceId: workspace.id,
    },
  });

  if (!project) return;

  await prisma.project.delete({
    where: { id: projectId },
  });

  revalidatePath("/projects");
  revalidatePath("/dashboard");
  redirect("/projects");
}