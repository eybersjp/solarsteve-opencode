import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@/test/utils";
import userEvent from "@testing-library/user-event";
import { z } from "zod";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockBack = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
    back: mockBack,
  }),
}));

const leadFormSchema = z.object({
  first_name: z.string().min(1, "First name is required"),
  last_name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  source: z.string().min(1, "Source is required"),
  status: z.string().min(1, "Status is required"),
  electricity_usage_kwh: z.number().optional(),
  monthly_electricity_spend: z.number().optional(),
});

describe("LeadForm schema", () => {
  it("rejects empty first_name", () => {
    const result = leadFormSchema.safeParse({
      first_name: "",
      source: "website",
      status: "new_lead",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("First name is required");
    }
  });

  it("rejects empty source", () => {
    const result = leadFormSchema.safeParse({
      first_name: "John",
      source: "",
      status: "new_lead",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0].message).toBe("Source is required");
    }
  });

  it("accepts valid form data", () => {
    const result = leadFormSchema.safeParse({
      first_name: "John",
      source: "website",
      status: "new_lead",
    });
    expect(result.success).toBe(true);
  });

  it("accepts number fields", () => {
    const result = leadFormSchema.safeParse({
      first_name: "John",
      source: "website",
      status: "new_lead",
      electricity_usage_kwh: 500,
      monthly_electricity_spend: 2500,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.electricity_usage_kwh).toBe(500);
    }
  });

  it("accepts optional fields as undefined", () => {
    const result = leadFormSchema.safeParse({
      first_name: "John",
      source: "website",
      status: "new_lead",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.last_name).toBeUndefined();
      expect(result.data.email).toBeUndefined();
    }
  });
});

describe("LeadForm rendering", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders create form with all sections", async () => {
    const { LeadForm } = await import("../lead-form");
    render(<LeadForm />);

    expect(screen.getByText("Contact Information")).toBeInTheDocument();
    expect(screen.getByText("Lead Details")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /create lead/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /cancel/i })
    ).toBeInTheDocument();
  });

  it("shows validation errors on submit with empty fields", async () => {
    const { LeadForm } = await import("../lead-form");
    render(<LeadForm />);

    const submitButton = screen.getByRole("button", { name: /create lead/i });
    await userEvent.click(submitButton);

    expect(await screen.findByText("First name is required")).toBeInTheDocument();
  });

  it("renders edit mode with initial data", async () => {
    const { LeadForm } = await import("../lead-form");
    const initialData = {
      id: "lead-1",
      first_name: "John",
      last_name: "Doe",
    };

    render(<LeadForm initialData={initialData} mode="edit" />);

    expect(
      screen.getByRole("button", { name: /update lead/i })
    ).toBeInTheDocument();
  });
});
