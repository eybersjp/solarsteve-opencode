import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";

const mockRequireUser = vi.fn();
const mockCreateClient = vi.fn();

vi.mock("@/lib/supabase/server", () => ({
  createClient: (...args: unknown[]) => mockCreateClient(...args),
}));

vi.mock("@/lib/auth/context", () => ({
  requireUser: (...args: unknown[]) => mockRequireUser(...args),
}));

function createMockQuery(result: {
  data: unknown;
  error: unknown;
  count?: number | null;
}) {
  const promise = Promise.resolve(result);
  const query = promise as Promise<typeof result> & {
    select: Mock;
    eq: Mock;
    order: Mock;
    single: Mock;
    range: Mock;
  };
  query.select = vi.fn().mockReturnValue(query);
  query.eq = vi.fn().mockReturnValue(query);
  query.order = vi.fn().mockReturnValue(query);
  query.single = vi.fn().mockReturnValue(query);
  query.range = vi.fn().mockReturnValue(query);
  return query;
}

const mockEquipment = [
  {
    id: "1",
    company_id: "company-1",
    brand: "Victron",
    model: "MultiPlus-II 48/5000",
    category: "inverter",
    is_active: true,
    created_at: "2025-01-01T00:00:00Z",
    updated_at: "2025-01-01T00:00:00Z",
  },
  {
    id: "2",
    company_id: "company-1",
    brand: "Pylontech",
    model: "US5000",
    category: "battery",
    is_active: true,
    created_at: "2025-01-02T00:00:00Z",
    updated_at: "2025-01-02T00:00:00Z",
  },
];

const mockAuthContext = {
  userId: "user-1",
  email: "test@example.com",
  fullName: "Test User",
  companyId: "company-1",
  role: "company_admin" as const,
  membershipId: "membership-1",
};

describe("equipment data layer", () => {
  let mockSupabase: { from: Mock };

  beforeEach(() => {
    vi.clearAllMocks();
    mockSupabase = {
      from: vi.fn(),
    };
    mockCreateClient.mockResolvedValue(mockSupabase);
    mockRequireUser.mockResolvedValue(mockAuthContext);
  });

  describe("getEquipmentForCurrentCompany", () => {
    it("queries equipment with is_active filter and pagination", async () => {
      const { getEquipmentForCurrentCompany } = await import("../equipment");
      const mockQuery = createMockQuery({
        data: mockEquipment,
        error: null,
        count: 2,
      });
      mockSupabase.from.mockReturnValue(mockQuery);

      const result = await getEquipmentForCurrentCompany();

      expect(mockSupabase.from).toHaveBeenCalledWith("equipment");
      expect(mockQuery.select).toHaveBeenCalledWith("*", {
        count: "exact",
        head: false,
      });
      expect(mockQuery.eq).toHaveBeenCalledWith("company_id", "company-1");
      expect(mockQuery.eq).toHaveBeenCalledWith("is_active", true);
      expect(mockQuery.order).toHaveBeenCalledWith("created_at", {
        ascending: false,
      });
      expect(mockQuery.range).toHaveBeenCalledWith(0, 19);
      expect(result.data).toEqual(mockEquipment);
      expect(result.count).toBe(2);
    });

    it("returns empty result on error", async () => {
      const { getEquipmentForCurrentCompany } = await import("../equipment");
      const mockQuery = createMockQuery({
        data: null,
        error: new Error("DB error"),
      });
      mockSupabase.from.mockReturnValue(mockQuery);

      const result = await getEquipmentForCurrentCompany();

      expect(result.data).toEqual([]);
      expect(result.count).toBe(0);
    });
  });

  describe("getEquipmentByIdForCurrentCompany", () => {
    it("queries equipment by id with single()", async () => {
      const { getEquipmentByIdForCurrentCompany } = await import("../equipment");
      const mockQuery = createMockQuery({
        data: mockEquipment[0],
        error: null,
      });
      mockSupabase.from.mockReturnValue(mockQuery);

      const result = await getEquipmentByIdForCurrentCompany("1");

      expect(mockSupabase.from).toHaveBeenCalledWith("equipment");
      expect(mockQuery.eq).toHaveBeenCalledWith("id", "1");
      expect(mockQuery.single).toHaveBeenCalled();
      expect(result).toEqual(mockEquipment[0]);
    });

    it("returns null on error", async () => {
      const { getEquipmentByIdForCurrentCompany } = await import("../equipment");
      const mockQuery = createMockQuery({
        data: null,
        error: new Error("Not found"),
      });
      mockSupabase.from.mockReturnValue(mockQuery);

      const result = await getEquipmentByIdForCurrentCompany("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("getEquipmentByCategory", () => {
    it("filters by category and is_active", async () => {
      const { getEquipmentByCategory } = await import("../equipment");
      const mockQuery = createMockQuery({
        data: [mockEquipment[0]],
        error: null,
      });
      mockSupabase.from.mockReturnValue(mockQuery);

      const result = await getEquipmentByCategory("inverter");

      expect(mockQuery.eq).toHaveBeenCalledWith("category", "inverter");
      expect(mockQuery.eq).toHaveBeenCalledWith("is_active", true);
      expect(mockQuery.order).toHaveBeenCalledWith("brand", {
        ascending: true,
      });
      expect(result).toHaveLength(1);
    });
  });

  describe("getActiveEquipmentForCurrentCompany", () => {
    it("filters by is_active and orders by brand", async () => {
      const { getActiveEquipmentForCurrentCompany } = await import("../equipment");
      const mockQuery = createMockQuery({
        data: mockEquipment,
        error: null,
      });
      mockSupabase.from.mockReturnValue(mockQuery);

      const result = await getActiveEquipmentForCurrentCompany();

      expect(mockQuery.eq).toHaveBeenCalledWith("is_active", true);
      expect(mockQuery.order).toHaveBeenCalledWith("brand", {
        ascending: true,
      });
      expect(result).toHaveLength(2);
    });
  });
});
