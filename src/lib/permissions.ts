import { prisma } from "@/lib/prisma";

export async function getWorkspaceRole(userId: string, workspaceId: string) {
  const membership = await prisma.workspaceMember.findUnique({
    where: {
      workspaceId_userId: {
        workspaceId,
        userId,
      },
    },
    select: {
      role: true,
    },
  });

  return membership?.role ?? null;
}

export async function isWorkspaceAdmin(userId: string, workspaceId: string) {
  const role = await getWorkspaceRole(userId, workspaceId);
  return role === "ADMIN";
}