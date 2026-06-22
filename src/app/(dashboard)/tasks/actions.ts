"use server";

import { createClient } from "@/lib/supabase/server";
import { requireUser } from "@/lib/auth/context";
import { requirePermission } from "@/lib/auth/rbac";
import { logActivity } from "@/lib/activity/log";
import { revalidatePath } from "next/cache";
import { canTransitionTaskStatus } from "@/lib/tasks/status";
import { isTaskPriority } from "@/lib/tasks/priority";
import { z } from "zod";
import type { TaskStatus, ChecklistItem } from "@/types/database";

const uuidSchema = z.string().uuid("Invalid ID format");
const uuidOptionalSchema = z.string().uuid().optional().nullable();

const taskSchema = z.object({
  project_id: z.string().uuid("Project is required and must be a valid UUID"),
  title: z.string().min(1, "Title is required"),
  description: z.string().optional().nullable(),
  assigned_to: uuidOptionalSchema,
  due_date: z.string().optional().nullable(),
  priority: z.string().min(1, "Priority is required"),
  status: z.string().optional(),
});

const checklistSchema = z.array(
  z.object({
    id: z.string().min(1),
    text: z.string().min(1, "Checklist item text cannot be empty"),
    completed: z.boolean(),
    completed_at: z.string().nullable().optional(),
    completed_by: z.string().nullable().optional(),
  })
);

export type TaskInput = z.infer<typeof taskSchema>;

export interface ActionResponse {
  success: boolean;
  error?: string;
  data?: { id: string };
}

export async function createTaskAction(input: TaskInput): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_tasks");
    const supabase = await createClient();

    const validated = taskSchema.parse(input);

    const { data: project } = await supabase
      .from("projects")
      .select("id")
      .eq("id", validated.project_id)
      .eq("company_id", ctx.companyId)
      .single();

    if (!project) {
      return { success: false, error: "Project not found or does not belong to your company" };
    }

    if (validated.assigned_to) {
      const { data: assignee } = await supabase
        .from("company_members")
        .select("id")
        .eq("company_id", ctx.companyId)
        .eq("user_id", validated.assigned_to)
        .eq("is_active", true)
        .single();

      if (!assignee) {
        return { success: false, error: "Assignee is not a member of your company" };
      }
    }

    const insertData: Record<string, unknown> = {
      company_id: ctx.companyId,
      project_id: validated.project_id,
      title: validated.title,
      description: validated.description || null,
      assigned_to: validated.assigned_to || null,
      due_date: validated.due_date || null,
      priority: validated.priority,
      status: "todo",
      checklist: [],
      created_by: ctx.userId,
    };

    const { data, error } = await supabase
      .from("project_tasks")
      .insert(insertData)
      .select("id")
      .single();

    if (error) {
      console.error("Create task error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "task_created",
      entityType: "task",
      entityId: data.id,
      details: { title: validated.title, project_id: validated.project_id },
    });

    revalidatePath("/tasks");
    revalidatePath(`/projects/${validated.project_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: data.id } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Create task action error:", err);
    return { success: false, error: "Failed to create task" };
  }
}

export async function updateTaskAction(
  id: string,
  input: Partial<TaskInput>
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_tasks");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: existing } = await supabase
      .from("project_tasks")
      .select("project_id, status")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Task not found" };
    }

    const validated = taskSchema.partial().parse(input);

    if (validated.project_id) {
      const { data: project } = await supabase
        .from("projects")
        .select("id")
        .eq("id", validated.project_id)
        .eq("company_id", ctx.companyId)
        .single();

      if (!project) {
        return { success: false, error: "Project not found or does not belong to your company" };
      }
    }

    if (validated.assigned_to) {
      const { data: assignee } = await supabase
        .from("company_members")
        .select("id")
        .eq("company_id", ctx.companyId)
        .eq("user_id", validated.assigned_to)
        .eq("is_active", true)
        .single();

      if (!assignee) {
        return { success: false, error: "Assignee is not a member of your company" };
      }
    }

    if (validated.priority && !isTaskPriority(validated.priority)) {
      return { success: false, error: "Invalid priority value" };
    }

    const updateData: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };

    if (validated.title !== undefined) updateData.title = validated.title;
    if (validated.description !== undefined) updateData.description = validated.description || null;
    if (validated.assigned_to !== undefined) updateData.assigned_to = validated.assigned_to || null;
    if (validated.due_date !== undefined) updateData.due_date = validated.due_date || null;
    if (validated.priority !== undefined) updateData.priority = validated.priority;
    if (validated.project_id !== undefined) updateData.project_id = validated.project_id;
    if (validated.status !== undefined) {
      if (!canTransitionTaskStatus(existing.status as TaskStatus, validated.status as TaskStatus)) {
        return {
          success: false,
          error: `Cannot transition from ${existing.status} to ${validated.status}`,
        };
      }
      updateData.status = validated.status;
      if (validated.status === "done") {
        updateData.completed_at = new Date().toISOString();
      } else if (existing.status === "done") {
        updateData.completed_at = null;
      }
    }

    const { error } = await supabase
      .from("project_tasks")
      .update(updateData)
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update task error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "task_updated",
      entityType: "task",
      entityId: validatedId,
      details: { title: validated.title },
    });

    revalidatePath("/tasks");
    revalidatePath(`/tasks/${validatedId}`);
    revalidatePath(`/projects/${existing.project_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Update task error:", err);
    return { success: false, error: "Failed to update task" };
  }
}

export async function updateTaskStatusAction(
  id: string,
  status: string
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_tasks");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);
    const newStatus = status as TaskStatus;

    const { data: existing } = await supabase
      .from("project_tasks")
      .select("status, project_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Task not found" };
    }

    if (!canTransitionTaskStatus(existing.status as TaskStatus, newStatus)) {
      return {
        success: false,
        error: `Cannot transition from ${existing.status} to ${status}`,
      };
    }

    const wasDone = existing.status === "done";
    const updateFields: Record<string, unknown> = {
      status: newStatus,
      updated_at: new Date().toISOString(),
    };

    if (newStatus === "done") {
      updateFields.completed_at = new Date().toISOString();
    } else if (wasDone) {
      updateFields.completed_at = null;
    }

    const { error } = await supabase
      .from("project_tasks")
      .update(updateFields)
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update task status error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "task_status_changed",
      entityType: "task",
      entityId: validatedId,
      details: { new_status: newStatus },
    });

    revalidatePath("/tasks");
    revalidatePath(`/tasks/${validatedId}`);
    revalidatePath(`/projects/${existing.project_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Update task status error:", err);
    return { success: false, error: "Failed to update task status" };
  }
}

export async function deleteTaskAction(id: string): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_tasks");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: existing } = await supabase
      .from("project_tasks")
      .select("id, title, project_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Task not found" };
    }

    const { error } = await supabase
      .from("project_tasks")
      .delete()
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Delete task error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "task_deleted",
      entityType: "task",
      entityId: validatedId,
    });

    revalidatePath("/tasks");
    revalidatePath(`/projects/${existing.project_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Delete task error:", err);
    return { success: false, error: "Failed to delete task" };
  }
}

export async function assignTaskAction(
  id: string,
  assignedTo: string | null
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_tasks");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const { data: existing } = await supabase
      .from("project_tasks")
      .select("id, project_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Task not found" };
    }

    if (assignedTo) {
      const validatedAssignee = uuidSchema.parse(assignedTo);
      const { data: assignee } = await supabase
        .from("company_members")
        .select("id")
        .eq("company_id", ctx.companyId)
        .eq("user_id", validatedAssignee)
        .eq("is_active", true)
        .single();

      if (!assignee) {
        return { success: false, error: "Assignee is not a member of your company" };
      }
    }

    const { error } = await supabase
      .from("project_tasks")
      .update({ assigned_to: assignedTo || null, updated_at: new Date().toISOString() })
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Assign task error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "task_assigned",
      entityType: "task",
      entityId: validatedId,
      details: { assigned_to: assignedTo },
    });

    revalidatePath("/tasks");
    revalidatePath(`/tasks/${validatedId}`);
    revalidatePath(`/projects/${existing.project_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Assign task error:", err);
    return { success: false, error: "Failed to assign task" };
  }
}

export async function updateTaskChecklistAction(
  id: string,
  checklist: ChecklistItem[]
): Promise<ActionResponse> {
  try {
    const ctx = await requireUser();
    requirePermission(ctx.role, "manage_tasks");
    const supabase = await createClient();
    const validatedId = uuidSchema.parse(id);

    const validatedChecklist = checklistSchema.parse(checklist);

    const { data: existing } = await supabase
      .from("project_tasks")
      .select("id, project_id")
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId)
      .single();

    if (!existing) {
      return { success: false, error: "Task not found" };
    }

    const { error } = await supabase
      .from("project_tasks")
      .update({ checklist: validatedChecklist, updated_at: new Date().toISOString() })
      .eq("id", validatedId)
      .eq("company_id", ctx.companyId);

    if (error) {
      console.error("Update checklist error:", error);
      return { success: false, error: error.message };
    }

    await logActivity({
      companyId: ctx.companyId,
      userId: ctx.userId,
      action: "checklist_updated",
      entityType: "task",
      entityId: validatedId,
    });

    revalidatePath("/tasks");
    revalidatePath(`/tasks/${validatedId}`);
    revalidatePath(`/projects/${existing.project_id}`);
    revalidatePath("/dashboard");
    return { success: true, data: { id: validatedId } };
  } catch (err) {
    if (err instanceof z.ZodError) {
      return { success: false, error: err.issues[0]?.message || "Validation error" };
    }
    console.error("Update checklist error:", err);
    return { success: false, error: "Failed to update checklist" };
  }
}

export async function toggleTaskChecklistItemAction(
  id: string,
  checklist: ChecklistItem[]
): Promise<ActionResponse> {
  return updateTaskChecklistAction(id, checklist);
}
