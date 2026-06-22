import { describe, it, expect } from "vitest";
import { getDesignWarnings } from "../design-warnings";

const validInput = {
  systemType: "hybrid",
  numPanels: 10,
  panelWattage: 550,
  inverterSizeKw: 5,
  numBatteries: 2,
  batteryCapacityKwh: 5,
  estMonthlyProduction: 660,
  avgMonthlyUsageKwh: 800,
  siteSurveyId: "survey-1",
};

describe("getDesignWarnings", () => {
  it("returns no warnings for a valid design", () => {
    const warnings = getDesignWarnings(validInput);
    expect(warnings).toHaveLength(0);
  });

  it("returns missing panel warning when no panels selected", () => {
    const warnings = getDesignWarnings({ ...validInput, numPanels: 0 });
    expect(warnings.some((w) => w.message.includes("panels"))).toBe(true);
  });

  it("returns missing inverter warning when no inverter", () => {
    const warnings = getDesignWarnings({ ...validInput, inverterSizeKw: 0 });
    expect(warnings.some((w) => w.message.includes("Inverter size"))).toBe(true);
  });

  it("returns missing battery warning when backup system has no batteries", () => {
    const warnings = getDesignWarnings({ ...validInput, numBatteries: 0 });
    expect(warnings.some((w) => w.message.includes("batteries"))).toBe(true);
  });

  it("does not warn about missing batteries for grid_tied", () => {
    const warnings = getDesignWarnings({ ...validInput, systemType: "grid_tied", numBatteries: 0 });
    expect(warnings.some((w) => w.message.includes("batteries"))).toBe(false);
  });

  it("warns when battery capacity is zero but backup required", () => {
    const warnings = getDesignWarnings({
      ...validInput,
      numBatteries: 1,
      batteryCapacityKwh: 0,
    });
    expect(warnings.some((w) => w.message.includes("Battery capacity is zero"))).toBe(true);
  });

  it("warns about low production when consumption much higher", () => {
    const warnings = getDesignWarnings({
      ...validInput,
      estMonthlyProduction: 200,
      avgMonthlyUsageKwh: 1000,
    });
    expect(warnings.some((w) => w.message.includes("lower"))).toBe(true);
  });

  it("does not warn about low production when production is adequate", () => {
    const warnings = getDesignWarnings({
      ...validInput,
      estMonthlyProduction: 800,
      avgMonthlyUsageKwh: 1000,
    });
    expect(warnings.some((w) => w.message.includes("lower"))).toBe(false);
  });

  it("warns when no site survey is linked", () => {
    const warnings = getDesignWarnings({ ...validInput, siteSurveyId: null });
    expect(warnings.some((w) => w.message.includes("site survey"))).toBe(true);
  });

  it("returns error severity for PV size zero", () => {
    const warnings = getDesignWarnings({
      ...validInput,
      numPanels: 0,
      panelWattage: 0,
    });
    expect(warnings.some((w) => w.severity === "error")).toBe(true);
  });

  it("returns error severity for battery size zero when backup required", () => {
    const warnings = getDesignWarnings({
      ...validInput,
      systemType: "off_grid",
      numBatteries: 1,
      batteryCapacityKwh: 0,
    });
    expect(warnings.some((w) => w.severity === "error" && w.message.includes("Battery capacity"))).toBe(true);
  });
});
