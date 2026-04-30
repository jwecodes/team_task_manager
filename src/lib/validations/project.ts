import { z } from "zod";

export const createProjectSchema = z.object({
  name: z
    .string()
    .min(3, "Project name must be at least 3 characters")
    .max(80, "Project name must be less than 80 characters"),
  description: z
    .string()
    .max(300, "Description must be less than 300 characters")
    .optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;