import { describe, it, expect } from "vitest";
import { validateFile, MAX_FILE_SIZE_BYTES } from "../validation";

describe("validateFile", () => {
  it("allows PDF files", () => {
    const file = new File(["pdf content"], "document.pdf", {
      type: "application/pdf",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(true);
  });

  it("allows PNG images", () => {
    const file = new File(["png content"], "image.png", {
      type: "image/png",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(true);
  });

  it("allows JPEG images", () => {
    const file = new File(["jpg content"], "photo.jpg", {
      type: "image/jpeg",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(true);
  });

  it("allows WEBP images", () => {
    const file = new File(["webp content"], "image.webp", {
      type: "image/webp",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(true);
  });

  it("allows CSV files", () => {
    const file = new File(["a,b,c"], "data.csv", { type: "text/csv" });
    const result = validateFile(file);
    expect(result.valid).toBe(true);
  });

  it("allows DOCX files", () => {
    const file = new File(["docx content"], "report.docx", {
      type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(true);
  });

  it("rejects executable .exe files", () => {
    const file = new File(["exe content"], "installer.exe", {
      type: "application/x-msdownload",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Executable");
  });

  it("rejects .bat script files", () => {
    const file = new File(["echo off"], "script.bat", {
      type: "text/plain",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Executable");
  });

  it("rejects .ps1 PowerShell scripts", () => {
    const file = new File(["Write-Host"], "script.ps1", {
      type: "text/plain",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("Executable");
  });

  it("rejects empty files", () => {
    const file = new File([], "empty.pdf", { type: "application/pdf" });
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("empty");
  });

  it("rejects oversized files", () => {
    const oversizedContent = new ArrayBuffer(MAX_FILE_SIZE_BYTES + 1);
    const file = new File([oversizedContent], "large.pdf", {
      type: "application/pdf",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("20 MB");
  });

  it("allows file at exactly max size", () => {
    const content = new ArrayBuffer(MAX_FILE_SIZE_BYTES);
    const file = new File([content], "exact.pdf", {
      type: "application/pdf",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(true);
  });

  it("rejects unknown binary formats", () => {
    const file = new File(["binary"], "file.bin", {
      type: "application/octet-stream",
    });
    const result = validateFile(file);
    expect(result.valid).toBe(false);
    expect(result.error).toContain("not supported");
  });
});
