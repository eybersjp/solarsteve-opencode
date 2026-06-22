import { describe, it, expect } from "vitest";
import { z } from "zod";

const customerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  company_name: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  address: z.string().optional(),
  customer_type: z.string().min(1, "Customer type is required"),
  notes: z.string().optional(),
});

describe("Customer validation schema", () => {
  it("rejects empty name", () => {
    const result = customerSchema.safeParse({
      name: "",
      customer_type: "residential",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Name is required");
    }
  });

  it("rejects invalid email", () => {
    const result = customerSchema.safeParse({
      name: "John Doe",
      email: "not-an-email",
      customer_type: "residential",
    });
    expect(result.success).toBe(false);
  });

  it("accepts valid customer", () => {
    const result = customerSchema.safeParse({
      name: "John Doe",
      customer_type: "residential",
    });
    expect(result.success).toBe(true);
  });

  it("accepts customer with all fields", () => {
    const result = customerSchema.safeParse({
      name: "Cape Town Solar",
      company_name: "Cape Town Solar Pty Ltd",
      email: "info@capesolar.co.za",
      phone: "+27 21 555 1234",
      whatsapp: "+27 21 555 1234",
      address: "1 Main Road, Cape Town",
      customer_type: "commercial",
      notes: "Prefers morning installations",
    });
    expect(result.success).toBe(true);
  });

  it("accepts empty email string", () => {
    const result = customerSchema.safeParse({
      name: "John Doe",
      email: "",
      customer_type: "residential",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing customer_type", () => {
    const result = customerSchema.safeParse({
      name: "John Doe",
      customer_type: "",
    });
    expect(result.success).toBe(false);
  });
});
