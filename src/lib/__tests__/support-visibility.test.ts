import { describe, it, expect } from "vitest";

interface Reply {
  id: string;
  body: string;
  visibility: string;
}

function filterPortalReplies(replies: Reply[]): Reply[] {
  return replies.filter((r) => r.visibility === "customer");
}

describe("Portal visibility filtering", () => {
  it("includes customer-visible replies", () => {
    const replies: Reply[] = [
      { id: "1", body: "Hello", visibility: "customer" },
    ];
    const filtered = filterPortalReplies(replies);
    expect(filtered).toHaveLength(1);
  });

  it("excludes internal notes", () => {
    const replies: Reply[] = [
      { id: "1", body: "Internal note", visibility: "internal" },
    ];
    const filtered = filterPortalReplies(replies);
    expect(filtered).toHaveLength(0);
  });

  it("shows only customer-visible replies when mixed", () => {
    const replies: Reply[] = [
      { id: "1", body: "Internal note", visibility: "internal" },
      { id: "2", body: "Customer reply", visibility: "customer" },
      { id: "3", body: "Another internal", visibility: "internal" },
      { id: "4", body: "Second customer reply", visibility: "customer" },
    ];
    const filtered = filterPortalReplies(replies);
    expect(filtered).toHaveLength(2);
    expect(filtered.every((r) => r.visibility === "customer")).toBe(true);
  });

  it("returns empty array for all internal notes", () => {
    const replies: Reply[] = [
      { id: "1", body: "Note 1", visibility: "internal" },
      { id: "2", body: "Note 2", visibility: "internal" },
    ];
    const filtered = filterPortalReplies(replies);
    expect(filtered).toHaveLength(0);
  });

  it("returns empty array for empty input", () => {
    const filtered = filterPortalReplies([]);
    expect(filtered).toHaveLength(0);
  });
});
