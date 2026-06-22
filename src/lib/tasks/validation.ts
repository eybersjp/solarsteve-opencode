import { z } from "zod";
import { isTaskStatus } from "./status";
import { isTaskPriority } from "./priority";

const uuidSchema = z.string().uuid("Invalid UUID");
const uuidOptionalSchema = z.string().uuid().optional().nullable();

const checklistItemSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1, "Checklist item text cannot be empty"),
  completed: z.boolean(),
  completed_at: z.string().nullable().optional(),
  completed_by: z.string().nullable().optional(),
});

const checklistArraySchema = z.array(checklistItemSchema);

export const createTaskSchema = z.object({
  project_id: uuidSchema,
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  assigned_to: uuidOptionalSchema,
  due_date: z.string().optional().nullable(),
  priority: z.string().refine(isTaskPriority, "Invalid priority"),
  status: z.string().refine(isTaskStatus, "Invalid status").optional(),
  checklist: z.array(checklistItemSchema).optional(),
});

export const updateTaskSchema = z.object({
  project_id: uuidSchema.optional(),
  title: z.string().trim().min(1, "Title is required").optional(),
  description: z.string().optional().nullable(),
  assigned_to: uuidOptionalSchema,
  due_date: z.string().optional().nullable(),
  priority: z.string().refine(isTaskPriority, "Invalid priority").optional(),
  status: z.string().refine(isTaskStatus, "Invalid status").optional(),
  checklist: z.array(checklistItemSchema).optional(),
});

export const updateTaskStatusSchema = z.object({
  status: z.string().refine(isTaskStatus, "Invalid status"),
});

export const assignTaskSchema = z.object({
  assigned_to: uuidOptionalSchema,
});

export const updateTaskChecklistSchema = z.object({
  checklist: checklistArraySchema,
});

export const toggleTaskChecklistItemSchema = z.object({
  item_id: z.string().min(1),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
