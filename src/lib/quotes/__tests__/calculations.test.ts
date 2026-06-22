import { describe, it, expect } from "vitest";
import {
  calculateSubtotal,
  calculateVAT,
  calculateTotal,
  calculateLineTotal,
  generateQuoteNumber,
  generateProjectNumber,
  parseQuoteSlug,
} from "../calculations";

describe("calculateSubtotal", () => {
  it("calculates subtotal from items", () => {
    const items = [
      { quantity: 2, unit_price: 1000 },
      { quantity: 1, unit_price: 5000 },
    ];
    expect(calculateSubtotal(items)).toBe(7000);
  });

  it("returns 0 for empty items", () => {
    expect(calculateSubtotal([])).toBe(0);
  });

  it("handles zero quantity", () => {
    const items = [{ quantity: 0, unit_price: 1000 }];
    expect(calculateSubtotal(items)).toBe(0);
  });

  it("handles zero unit price", () => {
    const items = [{ quantity: 5, unit_price: 0 }];
    expect(calculateSubtotal(items)).toBe(0);
  });

  it("handles decimal values", () => {
    const items = [{ quantity: 3, unit_price: 1499.99 }];
    expect(calculateSubtotal(items)).toBe(4499.97);
  });
});

describe("calculateVAT", () => {
  it("calculates 15% VAT", () => {
    expect(calculateVAT(1000)).toBe(150);
  });

  it("rounds to 2 decimal places", () => {
    expect(calculateVAT(333.33)).toBeCloseTo(50.0, 2);
  });

  it("returns 0 for 0 amount", () => {
    expect(calculateVAT(0)).toBe(0);
  });

  it("handles large amounts", () => {
    expect(calculateVAT(100000)).toBe(15000);
  });
});

describe("calculateTotal", () => {
  it("calculates total including VAT", () => {
    expect(calculateTotal(1000)).toBe(1150);
  });

  it("returns 0 for 0 amount", () => {
    expect(calculateTotal(0)).toBe(0);
  });
});

describe("calculateLineTotal", () => {
  it("calculates line total", () => {
    expect(calculateLineTotal(2, 1000)).toBe(2000);
  });

  it("returns 0 for zero quantity", () => {
    expect(calculateLineTotal(0, 1000)).toBe(0);
  });

  it("returns 0 for zero price", () => {
    expect(calculateLineTotal(5, 0)).toBe(0);
  });
});

describe("generateQuoteNumber", () => {
  it("generates correct format", () => {
    const result = generateQuoteNumber("TEST", 1);
    expect(result).toMatch(/^Q-TEST-\d{5}$/);
    expect(result).toBe("Q-TEST-00001");
  });

  it("pads sequence to 5 digits", () => {
    expect(generateQuoteNumber("TEST", 100)).toBe("Q-TEST-00100");
    expect(generateQuoteNumber("TEST", 99999)).toBe("Q-TEST-99999");
  });

  it("truncates long slugs to 8 chars", () => {
    const result = generateQuoteNumber("VERYLONGSLUG", 1);
    const parts = result.split("-");
    expect(parts[1].length).toBeLessThanOrEqual(8);
  });

  it("cleans non-alphanumeric characters", () => {
    const result = generateQuoteNumber("My Company!", 1);
    expect(result).toMatch(/^Q-/);
    expect(result).not.toContain("!");
  });

  it("falls back to COMPANY for empty slug", () => {
    const result = generateQuoteNumber("", 1);
    expect(result).toBe("Q-COMPANY-00001");
  });
});

describe("generateProjectNumber", () => {
  it("generates correct format", () => {
    const result = generateProjectNumber(2026, 1);
    expect(result).toMatch(/^P-2026-\d{5}$/);
    expect(result).toBe("P-2026-00001");
  });

  it("pads sequence to 5 digits", () => {
    expect(generateProjectNumber(2026, 100)).toBe("P-2026-00100");
    expect(generateProjectNumber(2026, 99999)).toBe("P-2026-99999");
  });
});

describe("parseQuoteSlug", () => {
  it("converts company name to slug", () => {
    expect(parseQuoteSlug("Solar Solutions SA")).toBe("SOLAR-SO");
  });

  it("truncates to 8 characters", () => {
    const result = parseQuoteSlug("Very Long Company Name Here");
    expect(result.length).toBeLessThanOrEqual(8);
  });

  it("removes special characters", () => {
    expect(parseQuoteSlug("Test!@# Corp")).not.toContain("!");
    expect(parseQuoteSlug("Test!@# Corp")).not.toContain("@");
  });

  it("falls back to COMPANY for empty string", () => {
    expect(parseQuoteSlug("")).toBe("COMPANY");
  });

  it("handles single word", () => {
    expect(parseQuoteSlug("Solar")).toBe("SOLAR");
  });
});
