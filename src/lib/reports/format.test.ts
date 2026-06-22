import { describe, it, expect } from "vitest";
import {
  formatReportCurrency,
  formatReportNumber,
  formatReportPercent,
  safeDivide,
  calculateRate,
} from "./format";

describe("formatReportCurrency", () => {
  it("formats a number as ZAR currency", () => {
    const result = formatReportCurrency(1000);
    expect(result).toContain("R");
    expect(result).toContain("000");
  });

  it("formats zero", () => {
    expect(formatReportCurrency(0)).toContain("R");
    expect(formatReportCurrency(0)).toContain("00");
  });

  it("returns R0.00 for null", () => {
    expect(formatReportCurrency(null)).toContain("R");
  });

  it("returns R0.00 for undefined", () => {
    expect(formatReportCurrency(undefined)).toContain("R");
  });
});

describe("formatReportNumber", () => {
  it("formats a number with grouping", () => {
    const result = formatReportNumber(1000000);
    expect(result).toContain("000");
  });

  it("returns 0 for null", () => {
    expect(formatReportNumber(null)).toBe("0");
  });

  it("formats a basic number", () => {
    expect(formatReportNumber(42)).toBe("42");
  });
});

describe("formatReportPercent", () => {
  it("formats a decimal as percentage", () => {
    expect(formatReportPercent(0.155)).toBe("15.5%");
  });

  it("formats zero", () => {
    expect(formatReportPercent(0)).toBe("0.0%");
  });

  it("returns 0.0% for null", () => {
    expect(formatReportPercent(null)).toBe("0.0%");
  });

  it("handles NaN input", () => {
    expect(formatReportPercent(NaN)).toBe("0.0%");
  });

  it("handles Infinity input", () => {
    expect(formatReportPercent(Infinity)).toBe("0.0%");
  });
});

describe("safeDivide", () => {
  it("divides normally", () => {
    expect(safeDivide(10, 2)).toBe(5);
  });

  it("returns 0 when denominator is 0", () => {
    expect(safeDivide(10, 0)).toBe(0);
  });

  it("returns 0 when numerator and denominator are 0", () => {
    expect(safeDivide(0, 0)).toBe(0);
  });
});

describe("calculateRate", () => {
  it("calculates rate correctly", () => {
    expect(calculateRate(5, 10)).toBe(0.5);
  });

  it("returns 0 for zero denominator", () => {
    expect(calculateRate(5, 0)).toBe(0);
  });
});
