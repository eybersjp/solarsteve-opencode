import { describe, it, expect } from "vitest";
import { formatZAR, formatDate, formatDateTime, formatNumber, formatPercentage } from "../formatters";

describe("formatZAR", () => {
  it("formats a number as ZAR currency", () => {
    expect(formatZAR(1000)).toBe("R\u00a01\u00a0000,00");
  });

  it("formats zero", () => {
    expect(formatZAR(0)).toBe("R\u00a00,00");
  });

  it("returns — for null", () => {
    expect(formatZAR(null)).toBe("—");
  });

  it("returns — for undefined", () => {
    expect(formatZAR(undefined)).toBe("—");
  });

  it("formats large numbers with grouping", () => {
    const result = formatZAR(245000);
    expect(result).toContain("R");
    expect(result).toContain("000");
  });

  it("formats decimal values", () => {
    const result = formatZAR(1500.5);
    expect(result).toContain("50");
  });
});

describe("formatDate", () => {
  it("formats an ISO date string", () => {
    const result = formatDate("2025-06-15T00:00:00Z");
    expect(result).toContain("Jun");
    expect(result).toContain("2025");
    expect(result).toContain("15");
  });

  it("returns — for null", () => {
    expect(formatDate(null)).toBe("—");
  });

  it("returns — for undefined", () => {
    expect(formatDate(undefined)).toBe("—");
  });

  it("returns — for empty string", () => {
    expect(formatDate("")).toBe("—");
  });
});

describe("formatDateTime", () => {
  it("formats an ISO date time string", () => {
    const result = formatDateTime("2025-06-15T14:30:00Z");
    expect(result).toContain("Jun");
    expect(result).toContain("2025");
    expect(result).toContain("15");
  });

  it("returns — for null", () => {
    expect(formatDateTime(null)).toBe("—");
  });
});

describe("formatNumber", () => {
  it("formats a number with grouping", () => {
    expect(formatNumber(1000000)).toContain("000");
  });

  it("returns — for null", () => {
    expect(formatNumber(null)).toBe("—");
  });

  it("formats a basic number", () => {
    expect(formatNumber(42)).toBe("42");
  });

  it("formats a decimal number", () => {
    const result = formatNumber(3.14);
    expect(result).toContain("14");
  });
});

describe("formatPercentage", () => {
  it("formats a percentage with one decimal", () => {
    expect(formatPercentage(15.5)).toBe("15.5%");
  });

  it("formats zero", () => {
    expect(formatPercentage(0)).toBe("0.0%");
  });

  it("returns — for null", () => {
    expect(formatPercentage(null)).toBe("—");
  });

  it("formats 100 percent", () => {
    expect(formatPercentage(100)).toBe("100.0%");
  });
});
