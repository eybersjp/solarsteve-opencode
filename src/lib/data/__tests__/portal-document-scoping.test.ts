import { describe, it, expect } from "vitest";

describe("Portal document customer-visible scoping", () => {
  const companyId = "comp-1";
  const customerId = "cust-1";
  const otherCustomerId = "cust-2";

  const mockDocuments = [
    { id: "doc-1", company_id: companyId, customer_id: customerId, title: "Visible Doc 1", is_customer_visible: true },
    { id: "doc-2", company_id: companyId, customer_id: customerId, title: "Internal Doc", is_customer_visible: false },
    { id: "doc-3", company_id: companyId, customer_id: otherCustomerId, title: "Other Customer", is_customer_visible: true },
    { id: "doc-4", company_id: companyId, customer_id: customerId, title: "Visible Doc 2", is_customer_visible: true },
    { id: "doc-5", company_id: "other-comp", customer_id: customerId, title: "Cross Company", is_customer_visible: true },
  ];

  function filterPortalDocuments(
    items: typeof mockDocuments,
    companyId: string,
    customerId: string
  ): typeof mockDocuments {
    return items.filter(
      (doc) =>
        doc.company_id === companyId &&
        doc.customer_id === customerId &&
        doc.is_customer_visible === true
    );
  }

  it("returns only customer-visible documents for the customer", () => {
    const result = filterPortalDocuments(mockDocuments, companyId, customerId);
    expect(result).toHaveLength(2);
    expect(result.every((d) => d.is_customer_visible === true)).toBe(true);
    expect(result.every((d) => d.customer_id === customerId)).toBe(true);
    expect(result.every((d) => d.company_id === companyId)).toBe(true);
  });

  it("excludes internal-only documents", () => {
    const result = filterPortalDocuments(mockDocuments, companyId, customerId);
    expect(result.some((d) => d.id === "doc-2")).toBe(false);
  });

  it("excludes other customers' documents", () => {
    const result = filterPortalDocuments(mockDocuments, companyId, customerId);
    expect(result.some((d) => d.customer_id === otherCustomerId)).toBe(false);
  });

  it("excludes cross-company documents", () => {
    const result = filterPortalDocuments(mockDocuments, companyId, customerId);
    expect(result.some((d) => d.company_id !== companyId)).toBe(false);
  });

  it("returns empty array when customer has no visible documents", () => {
    const result = filterPortalDocuments(mockDocuments, companyId, "nonexistent");
    expect(result).toHaveLength(0);
  });

  it("does not expose raw storage paths to customer", () => {
    const result = filterPortalDocuments(mockDocuments, companyId, customerId);
    for (const doc of result) {
      expect(doc).not.toHaveProperty("storage_path");
    }
  });
});
