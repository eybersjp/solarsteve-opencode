import { describe, it, expect } from "vitest";
import {
  SUPPORT_TICKET_PRIORITIES,
  SUPPORT_TICKET_PRIORITY_LABELS,
  isSupportTicketPriority,
} from "@/lib/support/priority";
import {
  SUPPORT_TICKET_CATEGORIES,
  SUPPORT_TICKET_CATEGORY_LABELS,
  isSupportTicketCategory,
} from "@/lib/support/category";

describe("Support ticket priority", () => {
  it("includes all expected priorities", () => {
    expect(SUPPORT_TICKET_PRIORITIES).toContain("low");
    expect(SUPPORT_TICKET_PRIORITIES).toContain("medium");
    expect(SUPPORT_TICKET_PRIORITIES).toContain("high");
    expect(SUPPORT_TICKET_PRIORITIES).toContain("critical");
  });

  it("has a label for every priority", () => {
    for (const p of SUPPORT_TICKET_PRIORITIES) {
      expect(SUPPORT_TICKET_PRIORITY_LABELS[p]).toBeTruthy();
    }
  });

  it("validates known priorities", () => {
    expect(isSupportTicketPriority("low")).toBe(true);
    expect(isSupportTicketPriority("critical")).toBe(true);
  });

  it("rejects unknown priorities", () => {
    expect(isSupportTicketPriority("urgent")).toBe(false);
    expect(isSupportTicketPriority("")).toBe(false);
    expect(isSupportTicketPriority(null)).toBe(false);
    expect(isSupportTicketPriority(undefined)).toBe(false);
  });
});

describe("Support ticket category", () => {
  it("includes all expected categories", () => {
    expect(SUPPORT_TICKET_CATEGORIES).toContain("inverter_fault");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("battery_fault");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("solar_production");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("monitoring");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("breaker_tripping");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("no_backup");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("low_savings");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("communication");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("customer_training");
    expect(SUPPORT_TICKET_CATEGORIES).toContain("other");
    expect(SUPPORT_TICKET_CATEGORIES.length).toBe(10);
  });

  it("has a label for every category", () => {
    for (const c of SUPPORT_TICKET_CATEGORIES) {
      expect(SUPPORT_TICKET_CATEGORY_LABELS[c]).toBeTruthy();
    }
  });

  it("validates known categories", () => {
    expect(isSupportTicketCategory("inverter_fault")).toBe(true);
    expect(isSupportTicketCategory("other")).toBe(true);
  });

  it("rejects unknown categories", () => {
    expect(isSupportTicketCategory("fake_category")).toBe(false);
    expect(isSupportTicketCategory("")).toBe(false);
    expect(isSupportTicketCategory(null)).toBe(false);
    expect(isSupportTicketCategory(undefined)).toBe(false);
  });
});
