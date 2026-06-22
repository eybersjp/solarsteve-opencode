import { describe, it, expect } from "vitest";
import { z } from "zod";

const equipmentSchema = z.object({
  brand: z.string().min(1, "Brand is required"),
  model: z.string().min(1, "Model is required"),
  category: z.string().min(1, "Category is required"),
  size_rating: z.string().optional().nullable(),
  cost_price: z.union([z.number().min(0, "Cost price cannot be negative"), z.null()]).optional().nullable(),
  selling_price: z.union([z.number().min(0, "Selling price cannot be negative"), z.null()]).optional().nullable(),
  supplier: z.string().optional().nullable(),
  datasheet_url: z.string().optional().nullable(),
  warranty_period: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

describe("Equipment Schema Validation", () => {
  it("accepts valid equipment data", () => {
    const result = equipmentSchema.safeParse({
      brand: "SunSynk",
      model: "5kW Hybrid",
      category: "inverter",
      cost_price: 15000,
      selling_price: 25000,
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty brand", () => {
    const result = equipmentSchema.safeParse({
      brand: "",
      model: "5kW Hybrid",
      category: "inverter",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("brand"))).toBe(true);
    }
  });

  it("rejects empty model", () => {
    const result = equipmentSchema.safeParse({
      brand: "SunSynk",
      model: "",
      category: "inverter",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes("model"))).toBe(true);
    }
  });

  it("rejects empty category", () => {
    const result = equipmentSchema.safeParse({
      brand: "SunSynk",
      model: "5kW Hybrid",
      category: "",
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative cost price", () => {
    const result = equipmentSchema.safeParse({
      brand: "SunSynk",
      model: "5kW Hybrid",
      category: "inverter",
      cost_price: -100,
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative selling price", () => {
    const result = equipmentSchema.safeParse({
      brand: "SunSynk",
      model: "5kW Hybrid",
      category: "inverter",
      selling_price: -50,
    });
    expect(result.success).toBe(false);
  });

  it("accepts zero prices", () => {
    const result = equipmentSchema.safeParse({
      brand: "SunSynk",
      model: "5kW Hybrid",
      category: "inverter",
      cost_price: 0,
      selling_price: 0,
    });
    expect(result.success).toBe(true);
  });

  it("accepts null prices", () => {
    const result = equipmentSchema.safeParse({
      brand: "SunSynk",
      model: "5kW Hybrid",
      category: "inverter",
      cost_price: null,
      selling_price: null,
    });
    expect(result.success).toBe(true);
  });

  it("accepts undefined prices", () => {
    const result = equipmentSchema.safeParse({
      brand: "SunSynk",
      model: "5kW Hybrid",
      category: "inverter",
    });
    expect(result.success).toBe(true);
  });
});
