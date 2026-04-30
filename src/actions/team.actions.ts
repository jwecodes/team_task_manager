"use server";

import crypto from "node:crypto";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requireWorkspaceAdmin } from "@/lib/workspace";

export type TeamActionState = {
  error?: string;
  success?: string;
  inviteToken?: string;
  inviteLink?: string;
};

export async function createWorkspaceInvite(
  prevState: TeamActionState,
  formData: FormData
): Promise<TeamActionState> {
  const { user, workspace } = await requireWorkspaceAdmin();

  const email = String(formData.get("email") || "").trim().toLowerCase();

  if (!email) {
    return { error: "Email is required" };
  }

  const existingMember = await prisma.workspaceMember.findFirst({
    where: {
      workspaceId: workspace.id,
      user: {
        email,
      },
    },
  });

  if (existingMember) {
    return { error: "This user is already in the workspace" };
  }

  const existingInvite = await prisma.workspaceInvite.findFirst({
    where: {
      workspaceId: workspace.id,
      email,
      acceptedAt: null,
      expiresAt: {
        gt: new Date(),
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const appUrl = process.env.APP_URL || "http://localhost:3000";

  if (existingInvite) {
    return {
      success: "An active invite already exists for this email.",
      inviteToken: existingInvite.token,
      inviteLink: `${appUrl}/onboarding?invite=${existingInvite.token}`,
    };
  }

  const token = crypto.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7);

  await prisma.workspaceInvite.create({
    data: {
      workspaceId: workspace.id,
      invitedById: user.id,
      email,
      token,
      expiresAt,
    },
  });

  revalidatePath("/team");

  return {
    success: "Invite created successfully.",
    inviteToken: token,
    inviteLink: `${appUrl}/onboarding?invite=${token}`,
  };
}

export async function revokeWorkspaceInvite(formData: FormData) {
  const { workspace } = await requireWorkspaceAdmin();

  const inviteId = String(formData.get("inviteId") || "");

  if (!inviteId) return;

  const invite = await prisma.workspaceInvite.findFirst({
    where: {
      id: inviteId,
      workspaceId: workspace.id,
      acceptedAt: null,
    },
  });

  if (!invite) return;

  await prisma.workspaceInvite.delete({
    where: {
      id: inviteId,
    },
  });

  revalidatePath("/team");
}