import { NextRequest, NextResponse } from "next/server";
import { entityContext, listRecords, masterClient, type DataRow } from "@/features/master-data/server";
import { employeeDemographicData } from "@/features/demographics/data";
import { canManageEmployeeDirectory } from "@/lib/auth/permissions";
import { employeeDemographicsXlsx, employeeExportFilters } from "@/features/master-data/employee-export";
import { todayWita } from "@/lib/domain/validity";
import { readableXlsx } from "@/lib/xlsx-readability";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams;
  const context = await entityContext("pegawai", search.get("branch") || undefined).catch(() => null);
  if (!context || !canManageEmployeeDirectory(context.scopes, context.branch))
    return NextResponse.json({ error: "Ekspor demografi hanya tersedia untuk HRGA dan Super Admin pada cabang ini." }, { status: 403 });
  const params = employeeExportFilters(Object.fromEntries(search));
  try {
    const rows: DataRow[] = [];
    for (let page = 1; page <= 10; page++) {
      const data = await listRecords(context.entity, context.branch, { ...params, page: String(page) }, undefined, 1000);
      if (data.total > 10000) return NextResponse.json({ error: "Lebih dari 10.000 pegawai. Persempit filter sebelum ekspor." }, { status: 413 });
      rows.push(...data.rows);
      if (rows.length >= data.total) break;
      if (!data.rows.length || page === 10) throw Error("Incomplete export");
    }
    const today = todayWita();
    const demographic = await employeeDemographicData(await masterClient(),context.branch,rows);
    const bytes = await readableXlsx(await employeeDemographicsXlsx(rows, context.branch, today, params, demographic));
    return new NextResponse(new Uint8Array(bytes), { headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Demografi Pegawai ${context.branch.replace(/[^a-z0-9_-]/gi, "")}-${today}.xlsx"`,
      "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff",
    } });
  } catch {
    return NextResponse.json({ error: "Data pegawai belum dapat diekspor. Silakan coba kembali." }, { status: 503 });
  }
}
