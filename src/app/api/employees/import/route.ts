import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { entityContext, masterClient } from "@/features/master-data/server";
import { canManageEmployeeDirectory } from "@/lib/auth/permissions";
import { boundedForm } from "@/lib/http/bounded-form";
import { MAX_DEMOGRAPHIC_BYTES, parseDemographics } from "@/features/demographics/parser";

export const runtime = "nodejs";
export const maxDuration = 60;
const headers = { "Cache-Control": "private, no-store" };
export async function POST(request: NextRequest) {
  if (request.headers.get("origin") !== request.nextUrl.origin) return NextResponse.json({error:"Permintaan tidak diizinkan."},{status:403,headers});
  try {
    const form = await boundedForm(request, MAX_DEMOGRAPHIC_BYTES + 128 * 1024);
    const context = await entityContext("pegawai", String(form.get("branch") || "")).catch(() => null);
    if (!context || !canManageEmployeeDirectory(context.scopes,context.branch)) return NextResponse.json({error:"Impor demografi hanya tersedia untuk HRGA dan Super Admin pada cabang ini."},{status:403,headers});
    const file = form.get("file"); if (!(file instanceof File)) throw Error("Pilih file demografi terlebih dahulu.");
    const parsed = await parseDemographics(file.name,Buffer.from(await file.arrayBuffer()),context.branch);
    const operation = String(form.get("operation") || "preview");
    if (!["preview","apply"].includes(operation)) throw Error("Pilihan impor tidak valid.");
    if (operation === "apply" && (form.get("fileHash") !== parsed.hash || form.get("confirmed") !== "yes" || !/^[a-f0-9]{32}$/.test(String(form.get("fingerprint") || ""))))
      return NextResponse.json({error:"File berubah atau belum dikonfirmasi. Periksa kembali sebelum menerapkan."},{status:409,headers});
    const db = await masterClient();
    const {data,error} = await db.rpc(operation === "preview" ? "preview_employee_demographics" : "apply_employee_demographics", {
      b:context.branch,items:parsed.items,...(operation === "apply" ? {expected:String(form.get("fingerprint")),filename:file.name.replace(/[^\p{L}\p{N} ._()-]/gu,"_").slice(0,180),filehash:parsed.hash} : {}),
    });
    if (error) {
      const message = ["P0001","40001"].includes(error.code) ? error.message : error.code === "42501" ? "Hak akses HRGA atau Super Admin diperlukan." : ["22007","22008","23514"].includes(error.code) ? "Periksa tanggal dan kelengkapan data kontrak pada file." : "Data belum dapat diproses. Tidak ada perubahan yang disimpan; coba kembali atau hubungi IT.";
      return NextResponse.json({error:message},{status:error.code === "40001" ? 409 : 422,headers});
    }
    if (operation === "apply") { revalidatePath("/master-data/pegawai","layout"); revalidatePath("/dashboard"); }
    return NextResponse.json({...data,phase:operation === "apply" ? "applied" : "preview",fileHash:parsed.hash,duplicates:parsed.duplicates,ignored:parsed.ignored},{headers});
  } catch (error) {
    return NextResponse.json({error:error instanceof Error ? error.message : "File belum dapat dibaca."},{status:400,headers});
  }
}
