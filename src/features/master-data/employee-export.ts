import ExcelJS from "exceljs";
import type { DataRow, QueryParams } from "./server";

const categories: Record<string, string> = { PT: "PT", PTT_REGULAR: "PTT Regular", PTT_PROJECT: "PTT Project", LS: "LS" };
const statuses: Record<string, string> = { active: "Aktif", inactive: "Tidak Aktif", unknown: "Belum dikonfirmasi" };
const verifications: Record<string, string> = { verified: "Terverifikasi", unverified: "Belum diverifikasi", pending: "Menunggu verifikasi", rejected: "Ditolak" };
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const missing = "Belum diisi";

export function employeeDemographics(rows: DataRow[]) {
  const dimensions = [
    ["Tipe pegawai", (r: DataRow) => categories[text(r.employment_category)] || "Belum dikonfirmasi"],
    ["Status kepegawaian", (r: DataRow) => statuses[text(r.employment_status)] || "Belum dikonfirmasi"],
    ["Unit organisasi", (r: DataRow) => text(r.organization_unit) || missing],
    ["Jabatan", (r: DataRow) => text(r.position) || missing],
    ["Kelengkapan NPP", (r: DataRow) => text(r.npp) ? "NPP tercatat" : "Tanpa NPP"],
  ] as const;
  return dimensions.map(([dimension, label]) => {
    const counts = new Map<string, number>();
    for (const row of rows) { const key = label(row); counts.set(key, (counts.get(key) || 0) + 1); }
    return { dimension, groups: [...counts].sort(([a], [b]) => a.localeCompare(b, "id")).map(([label, count]) => ({ label, count, share: rows.length ? count / rows.length : 0 })) };
  });
}

export function employeeExportFilters(params: QueryParams) {
  return {
    ...(params.q ? { q: params.q } : {}),
    ...(params.active === "true" || params.active === "false" ? { active: params.active } : {}),
    ...(params.filter ? { filter: params.filter, value: params.value } : {}),
    ...(params.sort ? { sort: params.sort, dir: params.dir } : {}),
    ...(params.archived === "true" ? { archived: "true" } : {}),
  } satisfies QueryParams;
}

export async function employeeDemographicsXlsx(rows: DataRow[], branch: string, today: string, params: QueryParams) {
  const book = new ExcelJS.Workbook(); book.creator = "VALIDA";
  const summary = book.addWorksheet("Ringkasan Demografi");
  summary.columns = [{ width: 26 }, { width: 42 }, { width: 16 }, { width: 17 }];
  summary.addRow(["DEMOGRAFI PEGAWAI"]);
  summary.mergeCells("A1:D1"); summary.getRow(1).font = { size: 18, bold: true, color: { argb: "FF0B2545" } }; summary.getRow(1).height = 32;
  summary.addRow([`Cabang ${branch} · ${today} WITA`]); summary.mergeCells("A2:D2");
  summary.addRow([params.archived === "true" ? "Cakupan: arsip pegawai sesuai filter" : "Cakupan: direktori pegawai sesuai filter"]); summary.mergeCells("A3:D3");
  summary.addRow(["Total pegawai", rows.length]);
  summary.addRow(["Satu baris detail mewakili satu pegawai. Jumlah sertifikat tidak dihitung sebagai jumlah pegawai."]); summary.mergeCells("A5:D5"); summary.getRow(5).height = 32;
  summary.addRow(["Ringkasan menggunakan tipe, status, unit, jabatan, dan kelengkapan NPP yang tercatat di direktori."]); summary.mergeCells("A6:D6"); summary.getRow(6).height = 32;
  const filters = [params.q ? `Pencarian: ${params.q}` : "", params.active === "true" ? "Rekaman aktif" : params.active === "false" ? "Rekaman nonaktif" : "",
    params.filter && params.value ? `${({ employment_category: "Tipe pegawai", employment_status: "Status kepegawaian", verification_status: "Verifikasi" } as Record<string,string>)[params.filter] || "Kategori"}: ${categories[params.value] || statuses[params.value] || verifications[params.value] || params.value}` : ""].filter(Boolean).join("; ");
  summary.addRow(["Filter yang digunakan", filters || "Semua pegawai pada daftar ini"]); summary.mergeCells("B7:D7"); summary.getRow(7).height = 34;
  summary.addRow([]);
  summary.addRow(["Kelompok", "Kategori", "Jumlah pegawai", "Persentase"]);
  for (const { dimension, groups } of employeeDemographics(rows)) {
    for (const group of groups) summary.addRow([dimension, group.label, group.count, group.share]);
  }
  summary.getColumn(4).numFmt = "0.0%";
  summary.views = [{ state: "frozen", ySplit: 9 }];
  const detail = book.addWorksheet("Daftar Pegawai", { views: [{ state: "frozen", ySplit: 1, xSplit: 2 }] });
  detail.columns = [
    { header: "No.", width: 7 }, { header: "Nama pegawai", width: 35 }, { header: "Tipe pegawai", width: 20 },
    { header: "NPP", width: 20 }, { header: "Jabatan", width: 32 }, { header: "Unit organisasi", width: 30 },
    { header: "Status kepegawaian", width: 24 }, { header: "Status rekaman", width: 20 }, { header: "Verifikasi", width: 24 },
  ];
  for (const [index, row] of rows.entries()) detail.addRow([
    index + 1, text(row.full_name), categories[text(row.employment_category)] || "Belum dikonfirmasi", text(row.npp) || (["LS", "PTT_PROJECT"].includes(text(row.employment_category)) ? "Non-NPP" : missing),
    text(row.position) || missing, text(row.organization_unit) || missing, statuses[text(row.employment_status)] || "Belum dikonfirmasi",
    row.is_active === true ? "Aktif" : "Nonaktif", verifications[text(row.verification_status)] || "Belum dikonfirmasi",
  ]);
  detail.getColumn(4).numFmt = "@";
  detail.autoFilter = { from: "A1", to: "I1" };
  for (const [sheet, header] of [[summary, 9], [detail, 1]] as const) {
    sheet.eachRow((row) => { row.alignment = { vertical: "middle", wrapText: true }; if (row.number >= header) row.height = 32; });
    sheet.getRow(header).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(header).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B2545" } };
    sheet.pageSetup = { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  }
  return new Uint8Array(await book.xlsx.writeBuffer());
}
