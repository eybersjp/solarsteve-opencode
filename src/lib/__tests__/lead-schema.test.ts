import { describe, it, expect } from "vitest";
import { z } from "zod";

const leadSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  site_address: z.string().optional(),
  source: z.string().min(1, "Source is required"),
  status: z.string().min(1, "Status is required"),
  electricity_usage_kwh: z.coerce.number().optional(),
  monthly_electricity_spend: z.coerce.number().optional(),
  property_type: z.string().optional(),
  solar_interest: z.string().optional(),
  notes: z.string().optional(),
  follow_up_date: z.string().optional(),
});

describe("Lead validation schema", () => {
  it("rejects empty first_name", () => {
    const result = leadSchema.safeParse({
      first_name: "",
      source: "website",
      status: "new_lead",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("First name is required");
    }
  });

  it("rejects invalid email", () => {
    const result = leadSchema.safeParse({
      first_name: "John",
      source: "website",
      status: "new_lead",
      email: "not-an-email",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid lead with required fields only", () => {
    const result = leadSchema.safeParse({
      first_name: "John",
      source: "website",
      status: "new_lead",
    });
    expect(result.success).toBe(true);
  });

  it("accepts lead with all fields", () => {
    const result = leadSchema.safeParse({
      first_name: "Johann",
      last_name: "van der Merwe",
      email: "johann@example.co.za",
      phone: "+27 82 555 1234",
      whatsapp: "+27 82 555 1234",
      site_address: "12 Sunset Avenue, Sandton",
      source: "referral",
      status: "qualified",
      electricity_usage_kwh: 1200,
      monthly_electricity_spend: 3500,
      property_type: "Residential",
      solar_interest: "Hybrid system with battery backup",
      notes: "Interested in solar",
      follow_up_date: "2026-07-01",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.first_name).toBe("Johann");
      expect(result.data.electricity_usage_kwh).toBe(1200);
    }
  });

  it("accepts empty email string", () => {
    const result = leadSchema.safeParse({
      first_name: "John",
      email: "",
      source: "website",
      status: "new_lead",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing source", () => {
    const result = leadSchema.safeParse({
      first_name: "John",
      source: "",
      status: "new_lead",
    });
    expect(result.success).toBe(false);
  });

  it("coerces string numbers to numbers", () => {
    const result = leadSchema.safeParse({
      first_name: "John",
      source: "website",
      status: "new_lead",
      electricity_usage_kwh: "800",
      monthly_electricity_spend: "2000",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.electricity_usage_kwh).toBe(800);
      expect(result.data.monthly_electricity_spend).toBe(2000);
    }
  });
});
