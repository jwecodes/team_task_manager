import { z } from "zod";

export const createTaskSchema = z.object({
  title: z
    .string()
    .min(3, "Task title must be at least 3 characters")
    .max(120, "Task title must be less than 120 characters"),
  description: z
    .string()
    .max(500, "Description must be less than 500 characters")
    .optional(),
  projectId: z.string().min(1, "Project is required"),
  assignedToId: z.string().optional(),
  dueDate: z.string().optional(),
});

export const updateTaskStatusSchema = z.object({
  taskId: z.string().min(1),
  status: z.enum(["TODO", "IN_PROGRESS", "DONE"]),
});

export const addMemberSchema = z.object({
  projectId: z.string().min(1),
  email: z.email("Enter a valid email"),
  role: z.enum(["ADMIN", "MEMBER"]),
});

export const updateMemberRoleSchema = z.object({
  projectId: z.string().min(1),
  userId: z.string().min(1),
  role: z.enum(["ADMIN", "MEMBER"]),
});

export const removeMemberSchema = z.object({
  projectId: z.string().min(1),
  userId: z.string().min(1),
});

export const updateProjectSchema = z.object({
  projectId: z.string().min(1),
  name: z
    .string()
    .min(3, "Project name must be at least 3 characters")
    .max(80, "Project name must be less than 80 characters"),
  description: z
    .string()
    .max(300, "Description must be less than 300 characters")
    .optional(),
});

export const deleteProjectSchema = z.object({
  projectId: z.string().min(1),
});

export const deleteTaskSchema = z.object({
  taskId: z.string().min(1),
});