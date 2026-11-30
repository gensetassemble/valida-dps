import type ExcelJS from "exceljs";
import { addPersonnelSheet, personnelExportHeaders } from "@/features/operations/personnel-export";
import { CLIENT_TEMPLATE_EXAMPLE_MARKER } from "./client-template";

export const PERSONNEL_TEMPLATE_FILENAME = "Update Table Sertifikat Kompetensi Personil.xlsx";

export function addPersonnelTemplate(book: ExcelJS.Workbook, branch: string) {
  addPersonnelSheet(book, [{
    id: "template-example",
    employment_category: "PT",
    npp: "00123",
    employee_name: `${CLIENT_TEMPLATE_EXAMPLE_MARKER} Nama Pegawai`,
    position: "Petugas Inspeksi",
    portfolio_plot: "HMPM",
    original_title: "Judul kompetensi sesuai sertifikat",
    issue_date: "2026-01-01",
    interval_months: 36,
    expiry_date: "2029-01-01",
    certificate_number: "CONTOH-SERTIFIKAT-001",
    notes: "Baris contoh saja. Isi data Anda pada baris kosong di bawahnya.",
    employment_status: "active",
    renewal_status: "unprocessed",
  }], branch === "DPS" ? "PT SUCOFINDO CABANG DENPASAR" : `CABANG ${branch}`);
  const sheet = book.getWorksheet("Kompetensi Personil")!;
  sheet.getCell("A1").value = "UPDATE TABLE SERTIFIKAT KOMPETENSI PERSONIL";
  sheet.getCell("A2").value = "Baris 6 adalah contoh dan tidak diimpor. Isi mulai baris 7, atau gunakan hasil ekspor untuk memperbarui sertifikat yang sudah tercatat.";
  sheet.getCell("D6").value = `${CLIENT_TEMPLATE_EXAMPLE_MARKER} Nama Pegawai`;
  sheet.getRow(6).font = { name: "Arial", size: 10, italic: true, color: { argb: "FF92400E" } };
  sheet.getRow(6).eachCell(cell => {
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFEF3C7" } };
  });
  sheet.getCell("K6").value = "https://drive.google.com/drive/folders/CONTOH";
  sheet.getCell("O6").value = "Belum Diproses";
  for (let r = 7; r <= 26; r++) {
    const row = sheet.getRow(r);
    row.height = 32;
    row.font = { name: "Arial", size: 10 };
    for (let c = 1; c <= personnelExportHeaders.length; c++) {
      const cell = row.getCell(c);
      cell.alignment = { horizontal: [1, 2, 3, 8, 9, 10, 14, 15].includes(c) ? "center" : "left", vertical: "middle", wrapText: true };
      cell.border = { top: { style: "thin", color: { argb: "FFCBD5E1" } }, bottom: { style: "thin", color: { argb: "FFCBD5E1" } }, left: { style: "thin", color: { argb: "FFCBD5E1" } }, right: { style: "thin", color: { argb: "FFCBD5E1" } } };
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: r % 2 ? "FFFFFFFF" : "FFF3FAF9" } };
    }
    row.getCell(3).numFmt = "@";
    row.getCell(12).numFmt = "@";
    row.getCell(8).numFmt = "dd mmm yyyy";
    row.getCell(10).numFmt = "dd mmm yyyy";
    row.getCell(9).numFmt = "0";
    row.getCell(2).dataValidation = { type: "list", allowBlank: true, formulae: ['"PT,PTT Regular,PTT Project,LS"'], showErrorMessage: true, error: "Pilih salah satu tipe pegawai pada daftar." };
    row.getCell(15).dataValidation = { type: "list", allowBlank: true, formulae: ['"Belum Diproses,Sedang Diproses,Sudah Diperpanjang,Tidak perlu perpanjangan"'] };
  }
  sheet.getCell("N4").note = "Sisa hari hanya sebagai informasi pada laporan. Kolom ini tidak mengubah data saat diimpor.";
  sheet.getCell("O4").note = "Catatan sedang dalam perpanjangan dapat memperbarui proses setelah hasil impor diperiksa dan diterapkan. Penyelesaian tetap memerlukan sertifikat pengganti.";
  sheet.autoFilter = { from: { row: 5, column: 1 }, to: { row: 26, column: personnelExportHeaders.length } };
  sheet.pageSetup.printArea = "A1:O26";
}
