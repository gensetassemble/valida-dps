import { describe, expect, it, vi } from "vitest";
import ExcelJS from "exceljs";
import { NextRequest } from "next/server";
const auth = vi.hoisted(() => ({ context: vi.fn(async () => ({ branch: "DPS" })) }));
vi.mock("server-only", () => ({}));
vi.mock("@/features/imports/server", () => ({ importApiContext: auth.context }));
import { GET } from "@/app/api/imports/template/route";
import { parseSource } from "@/features/imports/parser";
import { personnelExportHeaders, addPersonnelSheet } from "@/features/operations/personnel-export";

async function download() {
  const response = await GET(new NextRequest("https://example.invalid/api/imports/template?domain=personnel&branch=DPS"));
  const bytes = Buffer.from(await response.arrayBuffer());
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(bytes as unknown as Parameters<typeof book.xlsx.load>[0]);
  return { response, bytes, book, sheet: book.getWorksheet("Kompetensi Personil")! };
}

describe("personnel certificate template", () => {
  it("downloads the requested filename with the same report columns and header layout", async () => {
    const { response, book, sheet } = await download();
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="Update Table Sertifikat Kompetensi Personil.xlsx"');
    expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(book.worksheets.map(s => s.name)).toEqual(["Kompetensi Personil"]);
    const report = new ExcelJS.Workbook(); addPersonnelSheet(report, [], "Denpasar");
    for (let c = 1; c <= personnelExportHeaders.length; c++) {
      for (const r of [4, 5]) expect(sheet.getCell(r, c).text).toBe(report.worksheets[0].getCell(r, c).text);
      expect(sheet.getColumn(c).width).toBe(report.worksheets[0].getColumn(c).width);
    }
    expect(sheet.getCell("A1").text).toBe("UPDATE TABLE SERTIFIKAT KOMPETENSI PERSONIL");
    expect(sheet.getCell("A3").text).toContain("DENPASAR");
    expect(sheet.views[0]).toMatchObject({ state: "frozen", ySplit: 5, xSplit: 4 });
    expect(sheet.getCell("C7").numFmt).toBe("@");
    expect(sheet.getCell("L7").numFmt).toBe("@");
    expect(sheet.getCell("B7").dataValidation.formulae).toEqual(['"PT,PTT Regular,PTT Project,LS"']);
    expect(sheet.rowCount).toBe(26);
  });
  it("does not turn the example or blank formatted rows into certificates", async () => {
    const { bytes } = await download();
    await expect(parseSource("template.xlsx", bytes, "personnel")).rejects.toThrow("Isi setidaknya satu baris");
  });
  it("reads a completed row, preserving NPP, dates, remarks, and renewal screening", async () => {
    const { book, sheet } = await download();
    sheet.getRow(7).values = [1, "PT", "00123", "[CONTOH] Personil Uji", "Petugas", "HMPM", "Kompetensi Uji", new Date("2025-01-01T00:00:00Z"), 12, new Date("2026-01-01T00:00:00Z"), "https://drive.google.com/drive/folders/fixture", "SERTIFIKAT-UJI-001", "Dalam tahap perpanjangan", -1, "Sedang Diproses"];
    const parsed = await parseSource("template.xlsx", Buffer.from(await book.xlsx.writeBuffer()), "personnel");
    expect(parsed.rows).toHaveLength(1);
    expect(parsed.rows[0].row).toBe(7);
    expect(parsed.rows[0].normalized).toMatchObject({ employee_name: "[CONTOH] Personil Uji", npp: "00123", original_title: "Kompetensi Uji", issue_date: "2025-01-01", expiry_date: "2026-01-01", certificate_number: "SERTIFIKAT-UJI-001", notes: "Dalam tahap perpanjangan", renewal_intent: "processing" });
  });
  it("skips the marked example in CSV too", async () => {
    const csv = 'NPP,NAMA PEGAWAI,JUDUL LISENSI\n00123,[Contoh - Tidak Diimpor] Nama Pegawai,Contoh\n00124,Personil Uji,Kompetensi Uji\n';
    const parsed = await parseSource("template.csv", Buffer.from(csv), "personnel");
    expect(parsed.rows).toHaveLength(1); expect(parsed.rows[0].normalized.npp).toBe("00124");
  });
  it("keeps template authorization enforced before workbook generation", async () => {
    auth.context.mockResolvedValueOnce(null as never);
    const response = await GET(new NextRequest("https://example.invalid/api/imports/template?domain=personnel&branch=DPS"));
    expect(response.status).toBe(403);
  });
});
