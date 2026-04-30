import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getCurrentUserRecord } from "@/lib/current-user";

export async function getCurrentWorkspaceMembership() {
  const user = await getCurrentUserRecord();

  let membership = null;

  if (user.activeWorkspaceId) {
    membership = await prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId: user.activeWorkspaceId,
          userId: user.id,
        },
      },
      include: {
        workspace: true,
      },
    });
  }

  if (!membership) {
    membership = await prisma.workspaceMember.findFirst({
      where: {
        userId: user.id,
      },
      include: {
        workspace: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
  }

  return { user, membership };
}

export async function requireWorkspace() {
  const { user, membership } = await getCurrentWorkspaceMembership();

  if (!membership) {
    redirect("/onboarding");
  }

  return {
    user,
    workspace: membership.workspace,
    membership,
    role: membership.role,
  };
}

export async function requireWorkspaceAdmin() {
  const context = await requireWorkspace();

  if (context.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return context;
}

export async function getUserWorkspaces(userId: string) {
  return prisma.workspaceMember.findMany({
    where: { userId },
    include: {
      workspace: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "asc" },
  });
}