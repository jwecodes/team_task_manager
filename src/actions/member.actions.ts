"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireWorkspaceAdmin } from "@/lib/workspace";

export async function updateWorkspaceMemberRole(formData: FormData) {
  const { user, workspace } = await requireWorkspaceAdmin();

  const userId = String(formData.get("userId") || "");
  const role = String(formData.get("role") || "");

  if (!userId || !["ADMIN", "MEMBER"].includes(role)) {
    return;
  }

  await prisma.workspaceMember.update({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId,
      },
    },
    data: {
      role: role as "ADMIN" | "MEMBER",
    },
  });

  revalidatePath("/team");
  revalidatePath("/dashboard");
}

export async function removeWorkspaceMember(formData: FormData) {
  const { user, workspace } = await requireWorkspaceAdmin();

  const userId = String(formData.get("userId") || "");

  if (!userId || userId === user.id) {
    return;
  }

  const admins = await prisma.workspaceMember.count({
    where: {
      workspaceId: workspace.id,
      role: "ADMIN",
    },
  });

  const target = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId,
      },
    },
  });

  if (!target) return;

  if (target.role === "ADMIN" && admins <= 1) {
    return;
  }

  await prisma.workspaceMember.delete({
    where: {
      workspaceId_userId: {
        workspaceId: workspace.id,
        userId,
      },
    },
  });

  revalidatePath("/team");
  revalidatePath("/dashboard");
}