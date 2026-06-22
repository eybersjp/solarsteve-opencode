import { describe, it, expect } from "vitest";
import {
  isValidTransition,
  getNextValidStatuses,
  isTerminal,
  canTransitionTo,
  TERMINAL_STATUSES,
} from "../lead-status";

describe("isValidTransition", () => {
  it("allows new_lead → contacted", () => {
    expect(isValidTransition("new_lead", "contacted")).toBe(true);
  });

  it("allows new_lead → lost", () => {
    expect(isValidTransition("new_lead", "lost")).toBe(true);
  });

  it("allows contacted → qualified", () => {
    expect(isValidTransition("contacted", "qualified")).toBe(true);
  });

  it("allows qualified → site_visit_booked", () => {
    expect(isValidTransition("qualified", "site_visit_booked")).toBe(true);
  });

  it("allows quote_sent → won", () => {
    expect(isValidTransition("quote_sent", "won")).toBe(true);
  });

  it("allows quote_sent → lost", () => {
    expect(isValidTransition("quote_sent", "lost")).toBe(true);
  });

  it("allows negotiation → won", () => {
    expect(isValidTransition("negotiation", "won")).toBe(true);
  });

  it("rejects new_lead → won (skipping statuses)", () => {
    expect(isValidTransition("new_lead", "won")).toBe(false);
  });

  it("rejects new_lead → quote_sent (skipping statuses)", () => {
    expect(isValidTransition("new_lead", "quote_sent")).toBe(false);
  });

  it("rejects won → any (terminal)", () => {
    expect(isValidTransition("won", "lost")).toBe(false);
    expect(isValidTransition("won", "contacted")).toBe(false);
    expect(isValidTransition("won", "new_lead")).toBe(false);
  });

  it("rejects lost → any (terminal)", () => {
    expect(isValidTransition("lost", "won")).toBe(false);
    expect(isValidTransition("lost", "contacted")).toBe(false);
  });

  it("rejects contacted → won (skipping statuses)", () => {
    expect(isValidTransition("contacted", "won")).toBe(false);
  });

  it("rejects same status transition", () => {
    expect(isValidTransition("new_lead", "new_lead")).toBe(false);
    expect(isValidTransition("won", "won")).toBe(false);
  });

  it("allows site_visit_booked → quote_in_progress", () => {
    expect(isValidTransition("site_visit_booked", "quote_in_progress")).toBe(true);
  });

  it("allows quote_in_progress → quote_sent", () => {
    expect(isValidTransition("quote_in_progress", "quote_sent")).toBe(true);
  });

  it("allows quote_sent → negotiation", () => {
    expect(isValidTransition("quote_sent", "negotiation")).toBe(true);
  });

  it("rejects negotiation → quote_sent (backwards)", () => {
    expect(isValidTransition("negotiation", "quote_sent")).toBe(false);
  });
});

describe("getNextValidStatuses", () => {
  it("returns valid next statuses for new_lead", () => {
    const next = getNextValidStatuses("new_lead");
    expect(next).toContain("contacted");
    expect(next).toContain("lost");
    expect(next).not.toContain("won");
  });

  it("returns empty array for terminal statuses", () => {
    expect(getNextValidStatuses("won")).toEqual([]);
    expect(getNextValidStatuses("lost")).toEqual([]);
  });

  it("returns expected statuses for quote_sent", () => {
    const next = getNextValidStatuses("quote_sent");
    expect(next).toContain("negotiation");
    expect(next).toContain("won");
    expect(next).toContain("lost");
  });
});

describe("isTerminal", () => {
  it("identifies won as terminal", () => {
    expect(isTerminal("won")).toBe(true);
  });

  it("identifies lost as terminal", () => {
    expect(isTerminal("lost")).toBe(true);
  });

  it("identifies non-terminal statuses", () => {
    expect(isTerminal("new_lead")).toBe(false);
    expect(isTerminal("contacted")).toBe(false);
    expect(isTerminal("qualified")).toBe(false);
    expect(isTerminal("quote_sent")).toBe(false);
    expect(isTerminal("negotiation")).toBe(false);
  });
});

describe("canTransitionTo", () => {
  it("returns false for same status", () => {
    expect(canTransitionTo("new_lead", "new_lead")).toBe(false);
  });

  it("returns false for terminal current status", () => {
    expect(canTransitionTo("won", "lost")).toBe(false);
    expect(canTransitionTo("lost", "won")).toBe(false);
  });

  it("returns true for valid transition", () => {
    expect(canTransitionTo("new_lead", "contacted")).toBe(true);
  });

  it("returns false for invalid transition", () => {
    expect(canTransitionTo("new_lead", "won")).toBe(false);
  });
});

describe("TERMINAL_STATUSES", () => {
  it("contains won and lost", () => {
    expect(TERMINAL_STATUSES).toContain("won");
    expect(TERMINAL_STATUSES).toContain("lost");
    expect(TERMINAL_STATUSES).toHaveLength(2);
  });
});
