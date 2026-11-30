import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { employeeDemographics, employeeDemographicsXlsx } from "@/features/master-data/employee-export";

const rows = [
  { id: "1", full_name: "Pegawai Satu", npp: "00123", employment_category: "PT", employment_status: "active", organization_unit: "LAB", position: "Analis", is_active: true },
  { id: "2", full_name: "Pegawai Dua", npp: null, employment_category: "LS", employment_status: "inactive", organization_unit: "LAB", position: null, is_active: false },
  { id: "3", full_name: "=FORMULA()", employment_category: null, employment_status: "unknown", organization_unit: null, is_active: true },
];
describe("employee demographics", () => {
  it("counts employees by each dimension and exposes missing values", () => {
    const result = employeeDemographics(rows);
    for (const group of result) expect(group.groups.reduce((n, b) => n + b.count, 0)).toBe(3);
    expect(result[2].groups).toContainEqual({ label: "LAB", count: 2, share: 2 / 3 });
    expect(result[0].groups.some(b => b.label === "Belum dikonfirmasi")).toBe(true);
    expect(employeeDemographics([]).every(g => g.groups.length === 0)).toBe(true);
  });
  it("preserves NPP and categories, writes strings as text, and excludes unrelated fields", async () => {
    const book = new ExcelJS.Workbook();
    await book.xlsx.load(Uint8Array.from(await employeeDemographicsXlsx(rows.map(r => ({ ...r, email: "private@example.invalid", verification_note: "private" })), "DPS", "2026-11-30", {})).buffer);
    const detail = book.getWorksheet("Daftar Pegawai")!;
    expect(detail.getCell("D2").value).toBe("00123");
    expect(detail.getCell("C3").value).toBe("LS");
    expect(detail.getCell("D3").value).toBe("Non-NPP");
    expect(detail.getCell("B4").type).toBe(ExcelJS.ValueType.String);
    expect(detail.columnCount).toBe(9);
    expect(JSON.stringify(detail.getSheetValues())).not.toContain("private");
    expect(book.getWorksheet("Ringkasan Demografi")!.getCell("B4").value).toBe(3);
  });
});
