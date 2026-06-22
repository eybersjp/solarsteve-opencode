import type { TaskStatus } from "@/types/database";

export const TASK_STATUSES: TaskStatus[] = [
  "todo",
  "in_progress",
  "waiting",
  "blocked",
  "done",
  "cancelled",
];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  todo: "To Do",
  in_progress: "In Progress",
  waiting: "Waiting",
  blocked: "Blocked",
  done: "Done",
  cancelled: "Cancelled",
};

export const TASK_STATUS_BADGE_VARIANTS: Record<TaskStatus, string> = {
  todo: "bg-gray-100 text-gray-800",
  in_progress: "bg-blue-100 text-blue-800",
  waiting: "bg-yellow-100 text-yellow-800",
  blocked: "bg-red-100 text-red-800",
  done: "bg-green-100 text-green-800",
  cancelled: "bg-gray-100 text-gray-800",
};

export const TASK_STATUS_TRANSITIONS: Record<TaskStatus, TaskStatus[]> = {
  todo: ["in_progress", "waiting", "blocked", "cancelled"],
  in_progress: ["waiting", "blocked", "done", "cancelled"],
  waiting: ["in_progress", "blocked", "cancelled"],
  blocked: ["in_progress", "waiting", "cancelled"],
  done: ["in_progress"],
  cancelled: [],
};

export const TERMINAL_TASK_STATUSES: TaskStatus[] = ["cancelled"];

export function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus);
}

export function isValidTaskTransition(
  current: TaskStatus,
  next: TaskStatus
): boolean {
  if (current === next) return false;
  const allowed = TASK_STATUS_TRANSITIONS[current];
  if (!allowed) return false;
  return allowed.includes(next);
}

export function getNextValidTaskStatuses(
  current: TaskStatus
): TaskStatus[] {
  return TASK_STATUS_TRANSITIONS[current] || [];
}

export function isTaskTerminal(status: TaskStatus): boolean {
  return TERMINAL_TASK_STATUSES.includes(status);
}

export function canTransitionTaskStatus(
  current: TaskStatus,
  target: TaskStatus
): boolean {
  if (current === target) return false;
  if (isTaskTerminal(current)) return false;
  return isValidTaskTransition(current, target);
}

export const canTransitionTask = canTransitionTaskStatus;
