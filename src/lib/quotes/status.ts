import type { QuoteStatus } from "@/types/database";

export const QUOTE_STATUS_TRANSITIONS: Record<QuoteStatus, QuoteStatus[]> = {
  draft: ["sent"],
  sent: ["viewed", "accepted", "rejected", "expired"],
  viewed: ["accepted", "rejected", "expired"],
  accepted: [],
  rejected: [],
  expired: [],
};

export const TERMINAL_QUOTE_STATUSES: QuoteStatus[] = [
  "accepted",
  "rejected",
  "expired",
];

export function isValidQuoteTransition(
  current: QuoteStatus,
  next: QuoteStatus
): boolean {
  if (current === next) return false;
  const allowed = QUOTE_STATUS_TRANSITIONS[current];
  if (!allowed) return false;
  return allowed.includes(next);
}

export function getNextValidQuoteStatuses(
  current: QuoteStatus
): QuoteStatus[] {
  return QUOTE_STATUS_TRANSITIONS[current] || [];
}

export function isQuoteTerminal(status: QuoteStatus): boolean {
  return TERMINAL_QUOTE_STATUSES.includes(status);
}

export function canTransitionQuote(
  current: QuoteStatus,
  target: QuoteStatus
): boolean {
  if (current === target) return false;
  if (isQuoteTerminal(current)) return false;
  return isValidQuoteTransition(current, target);
}
