import { describe, it, expect } from "vitest";
import {
  isValidQuoteTransition,
  getNextValidQuoteStatuses,
  isQuoteTerminal,
  canTransitionQuote,
  TERMINAL_QUOTE_STATUSES,
} from "../status";

describe("isValidQuoteTransition", () => {
  it("allows draft → sent", () => {
    expect(isValidQuoteTransition("draft", "sent")).toBe(true);
  });

  it("allows sent → viewed", () => {
    expect(isValidQuoteTransition("sent", "viewed")).toBe(true);
  });

  it("allows sent → accepted", () => {
    expect(isValidQuoteTransition("sent", "accepted")).toBe(true);
  });

  it("allows sent → rejected", () => {
    expect(isValidQuoteTransition("sent", "rejected")).toBe(true);
  });

  it("allows sent → expired", () => {
    expect(isValidQuoteTransition("sent", "expired")).toBe(true);
  });

  it("allows viewed → accepted", () => {
    expect(isValidQuoteTransition("viewed", "accepted")).toBe(true);
  });

  it("allows viewed → rejected", () => {
    expect(isValidQuoteTransition("viewed", "rejected")).toBe(true);
  });

  it("allows viewed → expired", () => {
    expect(isValidQuoteTransition("viewed", "expired")).toBe(true);
  });

  it("rejects draft → accepted (skipping sent)", () => {
    expect(isValidQuoteTransition("draft", "accepted")).toBe(false);
  });

  it("rejects draft → rejected (skipping sent)", () => {
    expect(isValidQuoteTransition("draft", "rejected")).toBe(false);
  });

  it("rejects draft → viewed (skipping sent)", () => {
    expect(isValidQuoteTransition("draft", "viewed")).toBe(false);
  });

  it("rejects draft → expired (skipping sent)", () => {
    expect(isValidQuoteTransition("draft", "expired")).toBe(false);
  });

  it("rejects accepted → anything (terminal)", () => {
    expect(isValidQuoteTransition("accepted", "sent")).toBe(false);
    expect(isValidQuoteTransition("accepted", "viewed")).toBe(false);
    expect(isValidQuoteTransition("accepted", "rejected")).toBe(false);
  });

  it("rejects rejected → anything (terminal)", () => {
    expect(isValidQuoteTransition("rejected", "sent")).toBe(false);
    expect(isValidQuoteTransition("rejected", "accepted")).toBe(false);
  });

  it("rejects expired → anything (terminal)", () => {
    expect(isValidQuoteTransition("expired", "sent")).toBe(false);
    expect(isValidQuoteTransition("expired", "draft")).toBe(false);
  });

  it("rejects same status transition", () => {
    expect(isValidQuoteTransition("draft", "draft")).toBe(false);
    expect(isValidQuoteTransition("accepted", "accepted")).toBe(false);
  });
});

describe("getNextValidQuoteStatuses", () => {
  it("returns sent for draft", () => {
    const next = getNextValidQuoteStatuses("draft");
    expect(next).toEqual(["sent"]);
  });

  it("returns viewed, accepted, rejected, expired for sent", () => {
    const next = getNextValidQuoteStatuses("sent");
    expect(next).toContain("viewed");
    expect(next).toContain("accepted");
    expect(next).toContain("rejected");
    expect(next).toContain("expired");
    expect(next).toHaveLength(4);
  });

  it("returns accepted, rejected, expired for viewed", () => {
    const next = getNextValidQuoteStatuses("viewed");
    expect(next).toContain("accepted");
    expect(next).toContain("rejected");
    expect(next).toContain("expired");
  });

  it("returns empty for terminal statuses", () => {
    expect(getNextValidQuoteStatuses("accepted")).toEqual([]);
    expect(getNextValidQuoteStatuses("rejected")).toEqual([]);
    expect(getNextValidQuoteStatuses("expired")).toEqual([]);
  });
});

describe("isQuoteTerminal", () => {
  it("identifies accepted as terminal", () => {
    expect(isQuoteTerminal("accepted")).toBe(true);
  });

  it("identifies rejected as terminal", () => {
    expect(isQuoteTerminal("rejected")).toBe(true);
  });

  it("identifies expired as terminal", () => {
    expect(isQuoteTerminal("expired")).toBe(true);
  });

  it("identifies non-terminal statuses", () => {
    expect(isQuoteTerminal("draft")).toBe(false);
    expect(isQuoteTerminal("sent")).toBe(false);
    expect(isQuoteTerminal("viewed")).toBe(false);
  });
});

describe("canTransitionQuote", () => {
  it("returns false for same status", () => {
    expect(canTransitionQuote("draft", "draft")).toBe(false);
  });

  it("returns false for terminal current status", () => {
    expect(canTransitionQuote("accepted", "sent")).toBe(false);
    expect(canTransitionQuote("rejected", "draft")).toBe(false);
    expect(canTransitionQuote("expired", "draft")).toBe(false);
  });

  it("returns true for valid transition", () => {
    expect(canTransitionQuote("draft", "sent")).toBe(true);
  });

  it("returns false for invalid transition", () => {
    expect(canTransitionQuote("draft", "accepted")).toBe(false);
  });
});

describe("TERMINAL_QUOTE_STATUSES", () => {
  it("contains accepted, rejected, expired", () => {
    expect(TERMINAL_QUOTE_STATUSES).toContain("accepted");
    expect(TERMINAL_QUOTE_STATUSES).toContain("rejected");
    expect(TERMINAL_QUOTE_STATUSES).toContain("expired");
    expect(TERMINAL_QUOTE_STATUSES).toHaveLength(3);
  });
});
