import { describe, it, expect } from "vitest";
import { sanitizeFilename, buildStoragePath, parseStoragePath, assertSafeStoragePath } from "../storage-path";

describe("sanitizeFilename", () => {
  it("removes path traversal characters", () => {
    const result = sanitizeFilename("../../../etc/passwd");
    expect(result).not.toContain("..");
    expect(result).not.toContain("/");
  });

  it("replaces unsafe characters with underscores", () => {
    const result = sanitizeFilename('file<name>:test"*.pdf');
    expect(result).not.toContain("<");
    expect(result).not.toContain(">");
    expect(result).not.toContain(":");
    expect(result).not.toContain('"');
    expect(result).not.toContain("*");
    expect(result).toContain(".pdf");
  });

  it("replaces spaces with underscores", () => {
    const result = sanitizeFilename("my document file.pdf");
    expect(result).toBe("my_document_file.pdf");
  });

  it("truncates long filenames", () => {
    const longName = "a".repeat(300) + ".pdf";
    const result = sanitizeFilename(longName);
    expect(result.length).toBeLessThanOrEqual(204);
    expect(result.endsWith(".pdf")).toBe(true);
  });

  it("returns 'untitled' for empty string", () => {
    const result = sanitizeFilename("");
    expect(result).toBe("untitled");
  });

  it("handles filename without extension", () => {
    const result = sanitizeFilename("readme");
    expect(result).toBe("readme");
  });
});

describe("buildStoragePath", () => {
  it("builds correct storage path", () => {
    const path = buildStoragePath({
      companyId: "comp-1",
      entityType: "project",
      entityId: "proj-1",
      documentId: "doc-1",
      safeFilename: "report.pdf",
    });
    expect(path).toBe("company/comp-1/project/proj-1/doc-1--report.pdf");
  });

  it("includes all path components", () => {
    const path = buildStoragePath({
      companyId: "abc123",
      entityType: "customer",
      entityId: "cust456",
      documentId: "doc789",
      safeFilename: "photo.jpg",
    });
    const parts = path.split("/");
    expect(parts[0]).toBe("company");
    expect(parts[1]).toBe("abc123");
    expect(parts[2]).toBe("customer");
    expect(parts[3]).toBe("cust456");
    expect(parts[4]).toBe("doc789--photo.jpg");
  });
});

describe("parseStoragePath", () => {
  it("parses a valid storage path", () => {
    const result = parseStoragePath("company/abc123/project/proj-1/doc-1--report.pdf");
    expect(result).not.toBeNull();
    expect(result!.companyId).toBe("abc123");
    expect(result!.entityType).toBe("project");
    expect(result!.entityId).toBe("proj-1");
    expect(result!.documentId).toBe("doc-1");
    expect(result!.filename).toBe("report.pdf");
  });

  it("handles UUID document IDs with dashes", () => {
    const uuid = "550e8400-e29b-41d4-a716-446655440000";
    const path = buildStoragePath({
      companyId: "comp-1",
      entityType: "project",
      entityId: "proj-1",
      documentId: uuid,
      safeFilename: "report.pdf",
    });
    const result = parseStoragePath(path);
    expect(result).not.toBeNull();
    expect(result!.documentId).toBe(uuid);
    expect(result!.filename).toBe("report.pdf");
  });

  it("returns null for invalid path", () => {
    expect(parseStoragePath("invalid/path")).toBeNull();
  });

  it("returns null for path without company prefix", () => {
    expect(parseStoragePath("other/comp1/project/id/doc--file.pdf")).toBeNull();
  });

  it("returns null when no double-dash separator", () => {
    expect(parseStoragePath("company/comp1/project/id/doc-file.pdf")).toBeNull();
  });
});

describe("assertSafeStoragePath", () => {
  it("does not throw for valid storage path", () => {
    expect(() => assertSafeStoragePath("company/comp1/project/proj1/doc1--file.pdf")).not.toThrow();
  });

  it("throws on path traversal", () => {
    expect(() => assertSafeStoragePath("company/comp1/project/proj1/../doc1--file.pdf")).toThrow("Path traversal");
  });

  it("throws on absolute path", () => {
    expect(() => assertSafeStoragePath("/company/comp1/project/proj1/doc1--file.pdf")).toThrow("absolute");
  });

  it("throws on unsafe characters", () => {
    expect(() => assertSafeStoragePath("company/comp1/project/proj1/doc<1--file.pdf")).toThrow("unsafe");
  });

  it("throws on wrong prefix", () => {
    expect(() => assertSafeStoragePath("other/comp1/project/proj1/doc1--file.pdf")).toThrow("start with 'company'");
  });

  it("throws on too few path parts", () => {
    expect(() => assertSafeStoragePath("company/comp1/project")).toThrow("at least 5 parts");
  });
});
