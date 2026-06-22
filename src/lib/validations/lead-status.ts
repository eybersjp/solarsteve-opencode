import type { LeadStatus } from "@/types/database";

export const LEAD_STATUS_TRANSITIONS: Record<LeadStatus, LeadStatus[]> = {
  new_lead: ["contacted", "lost"],
  contacted: ["qualified", "lost"],
  qualified: ["site_visit_booked", "lost"],
  site_visit_booked: ["quote_in_progress", "lost"],
  quote_in_progress: ["quote_sent", "lost"],
  quote_sent: ["negotiation", "won", "lost"],
  negotiation: ["won", "lost"],
  won: [],
  lost: [],
};

export const TERMINAL_STATUSES: LeadStatus[] = ["won", "lost"];

export function isValidTransition(
  currentStatus: LeadStatus,
  newStatus: LeadStatus
): boolean {
  const allowed = LEAD_STATUS_TRANSITIONS[currentStatus];
  if (!allowed) return false;
  return allowed.includes(newStatus);
}

export function getNextValidStatuses(currentStatus: LeadStatus): LeadStatus[] {
  return LEAD_STATUS_TRANSITIONS[currentStatus] || [];
}

export function isTerminal(status: LeadStatus): boolean {
  return TERMINAL_STATUSES.includes(status);
}

export function getStatusOrderIndex(status: LeadStatus): number {
  const order: LeadStatus[] = [
    "new_lead",
    "contacted",
    "qualified",
    "site_visit_booked",
    "quote_in_progress",
    "quote_sent",
    "negotiation",
    "won",
    "lost",
  ];
  return order.indexOf(status);
}

export function canTransitionTo(
  currentStatus: LeadStatus,
  targetStatus: LeadStatus
): boolean {
  if (currentStatus === targetStatus) return false;
  if (isTerminal(currentStatus)) return false;
  return isValidTransition(currentStatus, targetStatus);
}
