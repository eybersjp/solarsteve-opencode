import { describe, it, expect } from "vitest";
import {
  calculateTotalPvKwp,
  calculateTotalBatteryKwh,
  calculateMonthlyProductionKwh,
  calculateMonthlySavingsZar,
  calculateDesignSummary,
} from "../calculations";

describe("calculateTotalPvKwp", () => {
  it("calculates PV kWp from panel count and wattage", () => {
    expect(calculateTotalPvKwp(10, 500)).toBe(5);
  });

  it("handles single panel", () => {
    expect(calculateTotalPvKwp(1, 550)).toBe(0.55);
  });

  it("returns 0 for zero panels", () => {
    expect(calculateTotalPvKwp(0, 500)).toBe(0);
  });

  it("returns 0 for zero wattage", () => {
    expect(calculateTotalPvKwp(10, 0)).toBe(0);
  });

  it("returns 0 for negative values", () => {
    expect(calculateTotalPvKwp(-5, 500)).toBe(0);
    expect(calculateTotalPvKwp(10, -100)).toBe(0);
  });

  it("handles decimal wattage", () => {
    expect(calculateTotalPvKwp(8, 545.5)).toBeCloseTo(4.364, 3);
  });
});

describe("calculateTotalBatteryKwh", () => {
  it("calculates total battery kWh", () => {
    expect(calculateTotalBatteryKwh(2, 5)).toBe(10);
  });

  it("handles single battery", () => {
    expect(calculateTotalBatteryKwh(1, 13.5)).toBe(13.5);
  });

  it("returns 0 for zero batteries", () => {
    expect(calculateTotalBatteryKwh(0, 5)).toBe(0);
  });

  it("returns 0 for zero capacity", () => {
    expect(calculateTotalBatteryKwh(2, 0)).toBe(0);
  });

  it("returns 0 for negative values", () => {
    expect(calculateTotalBatteryKwh(-1, 5)).toBe(0);
    expect(calculateTotalBatteryKwh(1, -5)).toBe(0);
  });
});

describe("calculateMonthlyProductionKwh", () => {
  it("calculates monthly production with default sun hours and efficiency", () => {
    const result = calculateMonthlyProductionKwh(5);
    expect(result).toBeCloseTo(5 * 5.5 * 30 * 0.8, 2);
  });

  it("accepts custom sun hours and efficiency", () => {
    const result = calculateMonthlyProductionKwh(5, 6, 0.85);
    expect(result).toBeCloseTo(5 * 6 * 30 * 0.85, 2);
  });

  it("returns 0 for zero PV size", () => {
    expect(calculateMonthlyProductionKwh(0)).toBe(0);
  });

  it("returns 0 for negative PV size", () => {
    expect(calculateMonthlyProductionKwh(-5)).toBe(0);
  });

  it("handles small PV size", () => {
    const result = calculateMonthlyProductionKwh(0.55);
    expect(result).toBeGreaterThan(0);
  });
});

describe("calculateMonthlySavingsZar", () => {
  it("calculates monthly savings at default tariff", () => {
    const result = calculateMonthlySavingsZar(600);
    expect(result).toBeCloseTo(600 * 2.5, 2);
  });

  it("uses custom tariff", () => {
    const result = calculateMonthlySavingsZar(600, 3.0);
    expect(result).toBeCloseTo(600 * 3.0, 2);
  });

  it("returns 0 for zero production", () => {
    expect(calculateMonthlySavingsZar(0)).toBe(0);
  });

  it("returns 0 for negative production", () => {
    expect(calculateMonthlySavingsZar(-100)).toBe(0);
  });

  it("returns 0 for zero tariff", () => {
    expect(calculateMonthlySavingsZar(600, 0)).toBe(0);
  });
});

describe("calculateDesignSummary", () => {
  it("returns a complete summary with all values", () => {
    const result = calculateDesignSummary({
      numPanels: 10,
      panelWattage: 550,
      numBatteries: 2,
      batteryCapacityKwh: 5,
    });

    expect(result.totalPvKwp).toBe(5.5);
    expect(result.totalBatteryKwh).toBe(10);
    expect(result.estMonthlyProduction).toBeGreaterThan(0);
    expect(result.estMonthlySavings).toBeGreaterThan(0);
  });

  it("handles zero values safely", () => {
    const result = calculateDesignSummary({
      numPanels: 0,
      panelWattage: 0,
      numBatteries: 0,
      batteryCapacityKwh: 0,
    });

    expect(result.totalPvKwp).toBe(0);
    expect(result.totalBatteryKwh).toBe(0);
    expect(result.estMonthlyProduction).toBe(0);
    expect(result.estMonthlySavings).toBe(0);
  });

  it("rounds values sensibly", () => {
    const result = calculateDesignSummary({
      numPanels: 3,
      panelWattage: 455,
      numBatteries: 1,
      batteryCapacityKwh: 5.123,
    });

    expect(Number.isFinite(result.totalPvKwp)).toBe(true);
    expect(Number.isFinite(result.totalBatteryKwh)).toBe(true);
    expect(Number.isFinite(result.estMonthlyProduction)).toBe(true);
    expect(Number.isFinite(result.estMonthlySavings)).toBe(true);
  });
});
