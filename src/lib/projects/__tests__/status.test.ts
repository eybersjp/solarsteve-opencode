import { describe, it, expect } from "vitest";
import {
  isValidProjectTransition,
  getNextValidProjectStatuses,
  isProjectTerminal,
  canTransitionProject,
  TERMINAL_PROJECT_STATUSES,
} from "../status";

describe("isValidProjectTransition", () => {
  it("allows approved → deposit_paid", () => {
    expect(isValidProjectTransition("approved", "deposit_paid")).toBe(true);
  });

  it("allows deposit_paid → design_finalised", () => {
    expect(isValidProjectTransition("deposit_paid", "design_finalised")).toBe(true);
  });

  it("allows design_finalised → materials_ordered", () => {
    expect(isValidProjectTransition("design_finalised", "materials_ordered")).toBe(true);
  });

  it("allows materials_ordered → installation_scheduled", () => {
    expect(isValidProjectTransition("materials_ordered", "installation_scheduled")).toBe(true);
  });

  it("allows installation_scheduled → installation_in_progress", () => {
    expect(isValidProjectTransition("installation_scheduled", "installation_in_progress")).toBe(true);
  });

  it("allows installation_in_progress → installation_complete", () => {
    expect(isValidProjectTransition("installation_in_progress", "installation_complete")).toBe(true);
  });

  it("allows installation_complete → commissioning_in_progress", () => {
    expect(isValidProjectTransition("installation_complete", "commissioning_in_progress")).toBe(true);
  });

  it("allows commissioning_in_progress → commissioned", () => {
    expect(isValidProjectTransition("commissioning_in_progress", "commissioned")).toBe(true);
  });

  it("allows commissioned → handover_complete", () => {
    expect(isValidProjectTransition("commissioned", "handover_complete")).toBe(true);
  });

  it("allows handover_complete → closed", () => {
    expect(isValidProjectTransition("handover_complete", "closed")).toBe(true);
  });

  it("rejects approved → installation_in_progress (skipping statuses)", () => {
    expect(isValidProjectTransition("approved", "installation_in_progress")).toBe(false);
  });

  it("allows active status → on_hold", () => {
    expect(isValidProjectTransition("approved", "on_hold")).toBe(true);
    expect(isValidProjectTransition("deposit_paid", "on_hold")).toBe(true);
    expect(isValidProjectTransition("installation_in_progress", "on_hold")).toBe(true);
  });

  it("allows on_hold → previous appropriate status", () => {
    expect(isValidProjectTransition("on_hold", "approved")).toBe(true);
    expect(isValidProjectTransition("on_hold", "deposit_paid")).toBe(true);
    expect(isValidProjectTransition("on_hold", "design_finalised")).toBe(true);
    expect(isValidProjectTransition("on_hold", "installation_scheduled")).toBe(true);
  });

  it("allows pre-installation status → cancelled", () => {
    expect(isValidProjectTransition("approved", "cancelled")).toBe(true);
    expect(isValidProjectTransition("deposit_paid", "cancelled")).toBe(true);
    expect(isValidProjectTransition("design_finalised", "cancelled")).toBe(true);
  });

  it("rejects closed → anything (terminal)", () => {
    expect(isValidProjectTransition("closed", "approved")).toBe(false);
    expect(isValidProjectTransition("closed", "on_hold")).toBe(false);
  });

  it("rejects cancelled → anything (terminal)", () => {
    expect(isValidProjectTransition("cancelled", "approved")).toBe(false);
    expect(isValidProjectTransition("cancelled", "on_hold")).toBe(false);
  });

  it("rejects same status transition", () => {
    expect(isValidProjectTransition("approved", "approved")).toBe(false);
    expect(isValidProjectTransition("closed", "closed")).toBe(false);
  });

  it("rejects backward transitions that aren't on_hold", () => {
    expect(isValidProjectTransition("deposit_paid", "approved")).toBe(false);
    expect(isValidProjectTransition("commissioned", "installation_complete")).toBe(false);
  });
});

describe("getNextValidProjectStatuses", () => {
  it("returns deposit_paid, on_hold, cancelled for approved", () => {
    const next = getNextValidProjectStatuses("approved");
    expect(next).toContain("deposit_paid");
    expect(next).toContain("on_hold");
    expect(next).toContain("cancelled");
  });

  it("returns empty for terminal statuses", () => {
    expect(getNextValidProjectStatuses("closed")).toEqual([]);
    expect(getNextValidProjectStatuses("cancelled")).toEqual([]);
  });
});

describe("isProjectTerminal", () => {
  it("identifies closed as terminal", () => {
    expect(isProjectTerminal("closed")).toBe(true);
  });

  it("identifies cancelled as terminal", () => {
    expect(isProjectTerminal("cancelled")).toBe(true);
  });

  it("identifies non-terminal statuses", () => {
    expect(isProjectTerminal("approved")).toBe(false);
    expect(isProjectTerminal("deposit_paid")).toBe(false);
    expect(isProjectTerminal("on_hold")).toBe(false);
    expect(isProjectTerminal("commissioned")).toBe(false);
  });
});

describe("canTransitionProject", () => {
  it("returns false for same status", () => {
    expect(canTransitionProject("approved", "approved")).toBe(false);
  });

  it("returns false for terminal current status", () => {
    expect(canTransitionProject("closed", "approved")).toBe(false);
    expect(canTransitionProject("cancelled", "approved")).toBe(false);
  });

  it("returns true for valid forward transition", () => {
    expect(canTransitionProject("approved", "deposit_paid")).toBe(true);
  });

  it("returns true for on_hold transition", () => {
    expect(canTransitionProject("approved", "on_hold")).toBe(true);
  });

  it("returns false for skip transition", () => {
    expect(canTransitionProject("approved", "installation_scheduled")).toBe(false);
  });
});

describe("TERMINAL_PROJECT_STATUSES", () => {
  it("contains closed and cancelled", () => {
    expect(TERMINAL_PROJECT_STATUSES).toContain("closed");
    expect(TERMINAL_PROJECT_STATUSES).toContain("cancelled");
    expect(TERMINAL_PROJECT_STATUSES).toHaveLength(2);
  });
});
