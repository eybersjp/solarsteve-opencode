import type { TaskPriority } from "@/types/database";
import { TASK_PRIORITIES } from "@/lib/constants";

export const SUPPORT_TICKET_PRIORITIES = TASK_PRIORITIES.map(p => p.value);

export const SUPPORT_TICKET_PRIORITY_LABELS: Record<TaskPriority, string> = Object.fromEntries(
  TASK_PRIORITIES.map(p => [p.value, p.label])
) as Record<TaskPriority, string>;

export function isSupportTicketPriority(value: unknown): value is TaskPriority {
  return SUPPORT_TICKET_PRIORITIES.includes(value as TaskPriority);
}
