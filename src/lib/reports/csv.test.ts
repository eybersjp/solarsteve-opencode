import { describe, it, expect } from "vitest";
import { escapeCsvCell, toCsv, rowsToCsv, csvFilename, createCsvFilename } from "./csv";

describe("escapeCsvCell", () => {
  it("returns empty string for null", () => {
    expect(escapeCsvCell(null)).toBe("");
  });

  it("returns empty string for undefined", () => {
    expect(escapeCsvCell(undefined)).toBe("");
  });

  it("passes through normal values", () => {
    expect(escapeCsvCell("hello")).toBe("hello");
  });

  it("escapes commas", () => {
    expect(escapeCsvCell("Smith, John")).toBe('"Smith, John"');
  });

  it("escapes quotes", () => {
    expect(escapeCsvCell('Say "Hello"')).toBe('"Say ""Hello"""');
  });

  it("escapes newlines", () => {
    expect(escapeCsvCell("Line1\nLine2")).toBe('"Line1\nLine2"');
  });
});

describe("toCsv", () => {
  it("returns empty string for empty array", () => {
    expect(toCsv([])).toBe("");
  });

  it("converts simple rows", () => {
    const rows = [
      { name: "Alice", age: 30 },
      { name: "Bob", age: 25 },
    ];
    const result = toCsv(rows);
    expect(result).toBe("name,age\r\nAlice,30\r\nBob,25");
  });

  it("escapes commas in values", () => {
    const rows = [{ name: "Smith, John", age: 30 }];
    const result = toCsv(rows);
    expect(result).toBe('name,age\r\n"Smith, John",30');
  });

  it("escapes quotes in values", () => {
    const rows = [{ name: 'Say "Hello"', age: 30 }];
    const result = toCsv(rows);
    expect(result).toBe('name,age\r\n"Say ""Hello""",30');
  });

  it("escapes newlines in values", () => {
    const rows = [{ name: "Line1\nLine2", age: 30 }];
    const result = toCsv(rows);
    expect(result).toBe('name,age\r\n"Line1\nLine2",30');
  });

  it("handles numeric and string fields", () => {
    const rows = [{ a: 1, b: "two", c: true }];
    const result = toCsv(rows);
    expect(result).toBe("a,b,c\r\n1,two,true");
  });

  it("handles null/undefined values", () => {
    const rows = [{ name: "Alice", age: null }];
    const result = toCsv(rows);
    expect(result).toBe("name,age\r\nAlice,");
  });
});

describe("rowsToCsv", () => {
  it("uses provided columns", () => {
    const rows = [{ name: "Alice", age: 30 }];
    const result = rowsToCsv(rows, ["name", "age"]);
    expect(result).toBe("name,age\r\nAlice,30");
  });

  it("returns empty for empty rows", () => {
    expect(rowsToCsv([])).toBe("");
  });
});

describe("csvFilename", () => {
  it("generates filename-safe name", () => {
    const name = csvFilename("Sales Pipeline Report");
    expect(name).toMatch(/^sales_pipeline_report_\d{4}-\d{2}-\d{2}\.csv$/);
  });

  it("handles special characters", () => {
    const name = csvFilename("Revenue $$ Report!!!");
    expect(name).toMatch(/^revenue_report_\d{4}-\d{2}-\d{2}\.csv$/);
  });
});

describe("createCsvFilename", () => {
  it("generates filename with range suffix", () => {
    const name = createCsvFilename("Sales Report", "last_30_days");
    expect(name).toMatch(/^sales_report_last_30_days_\d{4}-\d{2}-\d{2}\.csv$/);
  });

  it("generates filename without range", () => {
    const name = createCsvFilename("Test", "");
    expect(name).toMatch(/^test_\d{4}-\d{2}-\d{2}\.csv$/);
  });
});
