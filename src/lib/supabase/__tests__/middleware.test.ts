import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Mock } from "vitest";
import { NextRequest } from "next/server";

type MockSupabase = {
  auth: { getUser: Mock };
  from: Mock;
};

const mockCreateServerClient = vi.fn();

vi.mock("@supabase/ssr", () => ({
  createServerClient: (...args: unknown[]) => mockCreateServerClient(...args),
}));

function makeRequest(path: string): NextRequest {
  return new NextRequest(new URL(`http://localhost${path}`));
}

function makeSupabase(user: { id: string } | null): MockSupabase {
  return {
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user },
        error: user ? null : new Error("No user"),
      }),
    },
    from: vi.fn(),
  };
}

function makeMockQuery(result: { data: unknown; error: unknown }) {
  return {
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue(result),
    order: vi.fn().mockReturnThis(),
    limit: vi.fn().mockReturnThis(),
    range: vi.fn().mockReturnThis(),
  };
}

describe("proxy", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("redirects unauthenticated users to /login", async () => {
    const mockSupabase = makeSupabase(null);
    mockCreateServerClient.mockReturnValue(mockSupabase);

    const { proxy } = await import("@/proxy");
    const request = makeRequest("/dashboard");
    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe("http://localhost/login");
  });

  it("allows unauthenticated users on public routes", async () => {
    const mockSupabase = makeSupabase(null);
    mockCreateServerClient.mockReturnValue(mockSupabase);

    const { proxy } = await import("@/proxy");
    const request = makeRequest("/login");
    const response = await proxy(request);

    expect(response.status).toBe(200);
  });

  it("redirects unauthenticated users on portal routes", async () => {
    const mockSupabase = makeSupabase(null);
    mockCreateServerClient.mockReturnValue(mockSupabase);

    const { proxy } = await import("@/proxy");
    const request = makeRequest("/portal/documents");
    const response = await proxy(request);

    expect(response.status).toBe(307);
  });

  it("redirects authenticated users from /login to /dashboard", async () => {
    const mockSupabase = makeSupabase({ id: "user-1" });
    mockCreateServerClient.mockReturnValue(mockSupabase);

    const { proxy } = await import("@/proxy");
    const request = makeRequest("/login");
    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/dashboard"
    );
  });

  it("allows admin users on /settings", async () => {
    const user = { id: "user-1" };
    const mockSupabase = makeSupabase(user);
    mockSupabase.from = vi.fn().mockReturnValue(
      makeMockQuery({ data: { role: "company_admin" }, error: null })
    );
    mockCreateServerClient.mockReturnValue(mockSupabase);

    const { proxy } = await import("@/proxy");
    const request = makeRequest("/settings");
    const response = await proxy(request);

    expect(response.status).toBe(200);
  });

  it("redirects non-admin users from /settings to /dashboard", async () => {
    const user = { id: "user-1" };
    const mockSupabase = makeSupabase(user);
    mockSupabase.from = vi.fn().mockReturnValue(
      makeMockQuery({ data: { role: "sales_rep" }, error: null })
    );
    mockCreateServerClient.mockReturnValue(mockSupabase);

    const { proxy } = await import("@/proxy");
    const request = makeRequest("/settings");
    const response = await proxy(request);

    expect(response.status).toBe(307);
    expect(response.headers.get("location")).toBe(
      "http://localhost/dashboard"
    );
  });

  it("allows non-admin user on non-admin routes", async () => {
    const user = { id: "user-1" };
    const mockSupabase = makeSupabase(user);
    mockSupabase.from = vi.fn().mockReturnValue(
      makeMockQuery({ data: { role: "sales_rep" }, error: null })
    );
    mockCreateServerClient.mockReturnValue(mockSupabase);

    const { proxy } = await import("@/proxy");
    const request = makeRequest("/leads");
    const response = await proxy(request);

    expect(response.status).toBe(200);
  });
});
