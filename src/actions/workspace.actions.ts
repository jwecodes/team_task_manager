"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireWorkspace, requireWorkspaceAdmin } from "@/lib/workspace";
import { getCurrentUserRecord } from "@/lib/current-user";

export type WorkspaceActionState = {
  error?: string;
  success?: string;
};

export async function createWorkspace(
  prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getCurrentUserRecord();

  const name = String(formData.get("name") || "").trim();

  if (!name) {
    return { error: "Workspace name is required" };
  }

  const workspace = await prisma.workspace.create({
    data: {
      name,
      members: {
        create: {
          userId: user.id,
          role: "ADMIN",
        },
      },
    },
  });

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function joinWorkspace(
  prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const user = await getCurrentUserRecord();

  const token = String(formData.get("token") || "").trim();

  if (!token) {
    return { error: "Invite token is required" };
  }

  const invite = await prisma.workspaceInvite.findUnique({
    where: { token },
  });

  if (!invite) {
    return { error: "Invalid invite token" };
  }

  if (invite.acceptedAt) {
    return { error: "This invite has already been used" };
  }

  if (new Date(invite.expiresAt) < new Date()) {
    return { error: "This invite has expired" };
  }

  const existingMember = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId: invite.workspaceId,
        userId: user.id,
      },
    },
  });

  if (existingMember) {
    return { error: "You are already a member of this workspace" };
  }

  await prisma.$transaction([
    prisma.workspaceMember.create({
      data: {
        workspaceId: invite.workspaceId,
        userId: user.id,
        role: "MEMBER",
      },
    }),
    prisma.workspaceInvite.update({
      where: { id: invite.id },
      data: { acceptedAt: new Date() },
    }),
  ]);

  revalidatePath("/dashboard");
  redirect("/dashboard");
}

export async function switchWorkspace(formData: FormData) {
  const user = await getCurrentUserRecord();
  const workspaceId = String(formData.get("workspaceId") || "");

  if (!workspaceId) return;

  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId: user.id,
      },
    },
  });

  if (!membership) return;

  await prisma.user.update({
    where: { id: user.id },
    data: { activeWorkspaceId: workspaceId },
  });

  revalidatePath("/", "layout");
  redirect("/dashboard");
}

export async function updateWorkspaceName(
  prevState: WorkspaceActionState,
  formData: FormData
): Promise<WorkspaceActionState> {
  const { workspace } = await requireWorkspaceAdmin();

  const name = String(formData.get("name") || "").trim();

  if (!name) {
    return { error: "Workspace name is required" };
  }

  await prisma.workspace.update({
    where: { id: workspace.id },
    data: { name },
  });

  revalidatePath("/dashboard");
  revalidatePath("/settings");

  return { success: "Workspace name updated successfully" };
}

export async function deleteWorkspace(formData: FormData) {
  const { workspace } = await requireWorkspaceAdmin();

  await prisma.workspace.delete({
    where: { id: workspace.id },
  });

  redirect("/onboarding");
}