import { NextResponse } from "next/server";

// Keep old URLs closed without reading uploads or accessing employee records.
export function employeeTransferRetired() {
  return NextResponse.json(
    { error: "Fitur impor dan ekspor demografi sudah dihapus. Perbarui data melalui Direktori Pegawai." },
    { status: 410, headers: { "Cache-Control": "private, no-store" } },
  );
}
