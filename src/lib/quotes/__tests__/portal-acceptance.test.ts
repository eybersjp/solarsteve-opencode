import { describe, it, expect } from "vitest";
import {
  isValidQuoteTransition,
  isQuoteTerminal,
} from "../status";

describe("Portal quote acceptance validation", () => {
  it("allows sent quote to be accepted", () => {
    expect(isValidQuoteTransition("sent", "accepted")).toBe(true);
  });

  it("allows viewed quote to be accepted", () => {
    expect(isValidQuoteTransition("viewed", "accepted")).toBe(true);
  });

  it("rejects draft quote from being accepted directly", () => {
    expect(isValidQuoteTransition("draft", "accepted")).toBe(false);
  });

  it("rejects accepted quote from being accepted again", () => {
    expect(isValidQuoteTransition("accepted", "accepted")).toBe(false);
  });

  it("marks accepted as terminal", () => {
    expect(isQuoteTerminal("accepted")).toBe(true);
  });

  it("rejects rejected quote from being accepted", () => {
    expect(isValidQuoteTransition("rejected", "accepted")).toBe(false);
  });

  it("rejects expired quote from being accepted", () => {
    expect(isValidQuoteTransition("expired", "accepted")).toBe(false);
  });
});
