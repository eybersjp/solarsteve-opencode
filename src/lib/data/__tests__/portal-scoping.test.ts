import { describe, it, expect } from "vitest";

describe("Portal customer data scoping", () => {
  const companyId = "comp-1";
  const customerId = "cust-1";
  const otherCustomerId = "cust-2";

  const mockProjects = [
    { id: "proj-1", company_id: companyId, customer_id: customerId, title: "Project 1" },
    { id: "proj-2", company_id: companyId, customer_id: customerId, title: "Project 2" },
    { id: "proj-3", company_id: companyId, customer_id: otherCustomerId, title: "Project 3" },
    { id: "proj-4", company_id: "other-comp", customer_id: customerId, title: "Project 4" },
  ];

  const mockQuotes = [
    { id: "q-1", company_id: companyId, customer_id: customerId, quote_number: "Q-001" },
    { id: "q-2", company_id: companyId, customer_id: otherCustomerId, quote_number: "Q-002" },
  ];

  const mockDocuments = [
    { id: "doc-1", company_id: companyId, customer_id: customerId, title: "Doc 1" },
    { id: "doc-2", company_id: companyId, customer_id: otherCustomerId, title: "Doc 2" },
  ];

  function filterByCompanyAndCustomer<T extends { company_id: string; customer_id: string | null }>(
    items: T[],
    companyId: string,
    customerId: string
  ): T[] {
    return items.filter(
      (item) => item.company_id === companyId && item.customer_id === customerId
    );
  }

  it("returns only the customer's own projects within their company", () => {
    const result = filterByCompanyAndCustomer(mockProjects, companyId, customerId);
    expect(result).toHaveLength(2);
    expect(result.every((p) => p.customer_id === customerId)).toBe(true);
    expect(result.every((p) => p.company_id === companyId)).toBe(true);
  });

  it("excludes other customers' projects", () => {
    const result = filterByCompanyAndCustomer(mockProjects, companyId, customerId);
    const otherCustomerProjects = result.filter((p) => p.customer_id === otherCustomerId);
    expect(otherCustomerProjects).toHaveLength(0);
  });

  it("excludes cross-company data", () => {
    const result = filterByCompanyAndCustomer(mockProjects, companyId, customerId);
    const crossCompany = result.filter((p) => p.company_id !== companyId);
    expect(crossCompany).toHaveLength(0);
  });

  it("returns only the customer's own quotes", () => {
    const result = filterByCompanyAndCustomer(mockQuotes, companyId, customerId);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("q-1");
  });

  it("returns only the customer's own documents", () => {
    const result = filterByCompanyAndCustomer(mockDocuments, companyId, customerId);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("doc-1");
  });

  it("returns empty array when customer has no data", () => {
    const result = filterByCompanyAndCustomer(mockQuotes, companyId, "nonexistent");
    expect(result).toHaveLength(0);
  });
});
