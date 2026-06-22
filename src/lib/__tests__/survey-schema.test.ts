import { describe, it, expect } from "vitest";
import { z } from "zod";

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const siteSurveySchema = z.object({
  site_address: z.string().min(1, "Site address is required"),
  lead_id: z.string().regex(uuidRegex, "Invalid lead UUID").optional().nullable().or(z.literal("")),
  customer_id: z.string().regex(uuidRegex, "Invalid customer UUID").optional().nullable().or(z.literal("")),
  roof_type: z.string().optional().nullable(),
  roof_condition: z.string().optional().nullable(),
  phase_type: z.string().optional().nullable(),
  avg_monthly_usage_kwh: z.number().min(0).optional().nullable(),
  generator_present: z.boolean().optional(),
}).refine(
  (data) => data.lead_id || data.customer_id,
  { message: "At least one of lead or customer must be selected", path: ["lead_id"] }
);

describe("Site Survey Schema Validation", () => {
  it("accepts valid survey with lead", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "123 Main St",
      lead_id: "123e4567-e89b-12d3-a456-426614174000",
    });
    expect(result.success).toBe(true);
  });

  it("accepts valid survey with customer", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "123 Main St",
      customer_id: "123e4567-e89b-12d3-a456-426614174001",
    });
    expect(result.success).toBe(true);
  });

  it("accepts survey with both lead and customer", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "123 Main St",
      lead_id: "123e4567-e89b-12d3-a456-426614174000",
      customer_id: "123e4567-e89b-12d3-a456-426614174001",
    });
    expect(result.success).toBe(true);
  });

  it("rejects empty site address", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "",
      lead_id: "123e4567-e89b-12d3-a456-426614174000",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid lead UUID", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "123 Main St",
      lead_id: "not-a-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid customer UUID", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "123 Main St",
      customer_id: "bad-uuid",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing both lead and customer", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "123 Main St",
    });
    expect(result.success).toBe(false);
  });

  it("rejects negative monthly usage", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "123 Main St",
      lead_id: "123e4567-e89b-12d3-a456-426614174000",
      avg_monthly_usage_kwh: -100,
    });
    expect(result.success).toBe(false);
  });

  it("accepts zero monthly usage", () => {
    const result = siteSurveySchema.safeParse({
      site_address: "123 Main St",
      lead_id: "123e4567-e89b-12d3-a456-426614174000",
      avg_monthly_usage_kwh: 0,
    });
    expect(result.success).toBe(true);
  });
});
