import { describe, it, expect } from "vitest";
import { z } from "zod";

const systemDesignSchema = z.object({
  system_type: z.string().min(1, "System type is required"),
  site_survey_id: z.string().optional().nullable(),
  lead_id: z.string().optional().nullable(),
  customer_id: z.string().optional().nullable(),
  inverter_brand: z.string().optional().nullable(),
  inverter_model: z.string().optional().nullable(),
  inverter_size_kw: z.number().min(0).optional().nullable(),
  num_inverters: z.number().int().min(0).optional(),
  battery_brand: z.string().optional().nullable(),
  battery_model: z.string().optional().nullable(),
  battery_capacity_kwh: z.number().min(0).optional().nullable(),
  num_batteries: z.number().int().min(0).optional(),
  panel_brand: z.string().optional().nullable(),
  panel_wattage: z.number().int().min(0).optional().nullable(),
  num_panels: z.number().int().min(0).optional().nullable(),
  total_pv_kwp: z.number().min(0).optional().nullable(),
  mounting_type: z.string().optional().nullable(),
  est_daily_production: z.number().min(0).optional().nullable(),
  est_monthly_production: z.number().min(0).optional().nullable(),
  est_savings: z.number().min(0).optional().nullable(),
  backup_load_notes: z.string().optional().nullable(),
  technical_notes: z.string().optional().nullable(),
});

describe("System Design Schema Validation", () => {
  it("accepts valid design data", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "hybrid",
      inverter_brand: "SunSynk",
      inverter_size_kw: 5,
      num_inverters: 1,
      battery_capacity_kwh: 10,
      num_batteries: 2,
      panel_wattage: 550,
      num_panels: 10,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty system type", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative inverter size", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "hybrid",
      inverter_size_kw: -1,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative num_panels", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "hybrid",
      num_panels: -5,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("num_panels"))).toBe(true);
    }
  });

  it("rejects negative num_batteries", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "hybrid",
      num_batteries: -1,
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("num_batteries"))).toBe(true);
    }
  });

  it("rejects negative battery_capacity_kwh", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "hybrid",
      battery_capacity_kwh: -5,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative panel_wattage", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "hybrid",
      panel_wattage: -100,
    });
    expect(result.success).toBe(false);
  });

  it("accepts non-integer inverter_size_kw", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "hybrid",
      inverter_size_kw: 5.5,
    });
    expect(result.success).toBe(true);
  });

  it("accepts minimal design with just system_type", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "grid_tied",
    });
    expect(result.success).toBe(true);
  });

  it("accepts zero quantities", () => {
    const result = systemDesignSchema.safeParse({
      system_type: "grid_tied",
      num_panels: 0,
      num_batteries: 0,
      num_inverters: 0,
    });
    expect(result.success).toBe(true);
  });
});
