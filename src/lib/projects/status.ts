import type { ProjectStatus } from "@/types/database";

export const PROJECT_STATUS_TRANSITIONS: Record<
  ProjectStatus,
  ProjectStatus[]
> = {
  approved: ["deposit_paid", "on_hold", "cancelled"],
  deposit_paid: ["design_finalised", "on_hold", "cancelled"],
  design_finalised: ["materials_ordered", "on_hold", "cancelled"],
  materials_ordered: ["installation_scheduled", "on_hold", "cancelled"],
  installation_scheduled: ["installation_in_progress", "on_hold"],
  installation_in_progress: ["installation_complete", "on_hold"],
  installation_complete: ["commissioning_in_progress", "on_hold"],
  commissioning_in_progress: ["commissioned", "on_hold"],
  commissioned: ["handover_complete", "on_hold"],
  handover_complete: ["closed", "on_hold"],
  closed: [],
  on_hold: [
    "approved",
    "deposit_paid",
    "design_finalised",
    "materials_ordered",
    "installation_scheduled",
    "installation_in_progress",
    "installation_complete",
    "commissioning_in_progress",
    "commissioned",
    "handover_complete",
  ],
  cancelled: [],
};

export const TERMINAL_PROJECT_STATUSES: ProjectStatus[] = [
  "closed",
  "cancelled",
];

export function isValidProjectTransition(
  current: ProjectStatus,
  next: ProjectStatus
): boolean {
  if (current === next) return false;
  const allowed = PROJECT_STATUS_TRANSITIONS[current];
  if (!allowed) return false;
  return allowed.includes(next);
}

export function getNextValidProjectStatuses(
  current: ProjectStatus
): ProjectStatus[] {
  return PROJECT_STATUS_TRANSITIONS[current] || [];
}

export function isProjectTerminal(status: ProjectStatus): boolean {
  return TERMINAL_PROJECT_STATUSES.includes(status);
}

export function canTransitionProject(
  current: ProjectStatus,
  target: ProjectStatus
): boolean {
  if (current === target) return false;
  if (isProjectTerminal(current)) return false;
  return isValidProjectTransition(current, target);
}
