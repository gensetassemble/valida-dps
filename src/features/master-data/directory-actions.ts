"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { requireActiveUser } from "@/lib/auth/guards";
import { canManageEmployeeDirectory } from "@/lib/auth/permissions";
import { masterClient, publicDatabaseError } from "./server";
import { employeeIdentitySchema } from "./employee-identity";

const identityRequest = z.object({
  employee: z.uuid(),
  branch: z.string().regex(/^[A-Z0-9]{2,8}$/),
  updated_at: z.iso.datetime({ offset: true }),
  details: employeeIdentitySchema,
}).strict();

export async function saveEmployeeIdentity(input: unknown) {
  const context = await requireActiveUser();
  const parsed = identityRequest.safeParse(input);
  if (!parsed.success) return {
    error: "Periksa kembali isian pegawai yang ditandai.",
    fields: Object.fromEntries(parsed.error.issues.map(issue => [String(issue.path.at(-1)), issue.message])),
  };
  const p = parsed.data;
  if (!canManageEmployeeDirectory(context.scopes, p.branch)) return {
    error: "Perubahan data pegawai hanya untuk HRGA dan Super Admin pada cabang ini.",
  };
  const db = await masterClient();
  const { data, error } = await db.from("employee_directory")
    .update(p.details)
    .eq("id", p.employee).eq("branch_code", p.branch)
    .eq("updated_at", p.updated_at)
    .is("archived_at", null).is("merged_into_employee_id", null)
    .select("id").maybeSingle();
  if (error) return { error: publicDatabaseError(error.code) };
  if (!data) return { error: "Data sudah berubah atau pegawai tidak dapat diubah. Tutup lalu buka kembali data terbaru." };
  revalidatePath("/master-data/pegawai", "layout");
  revalidatePath("/kompetensi-personil", "layout");
  revalidatePath("/dashboard");
  return { ok: true };
}
const schema = z
  .object({
    employee: z.uuid(),
    branch: z.string().regex(/^[A-Z0-9]{2,8}$/),
    operation: z.enum(["archive", "restore", "verify"]),
    reason: z.string().trim().min(8).max(2000),
    updated_at: z.iso.datetime({ offset: true }),
    confirmed: z.literal(true),
  })
  .strict();
export async function manageEmployeeDirectory(input: unknown) {
  const context = await requireActiveUser();
  const parsed = schema.safeParse(input);
  if (!parsed.success)
    return {
      error:
        "Periksa tindakan, keterangan (minimal 8 karakter), dan konfirmasi Anda.",
    };
  const p = parsed.data;
  if (!canManageEmployeeDirectory(context.scopes, p.branch))
    return {
      error:
        "Pengelolaan direktori hanya untuk IT Officer dan HRGA pada cabang ini.",
    };
  const db = await masterClient();
  const { error } = await db.rpc("manage_employee_directory", {
    employee: p.employee,
    b: p.branch,
    operation: p.operation,
    reason: p.reason,
    expected_updated_at: p.updated_at,
  });
  if (error)
    return {
      error:
        error.code === "P0001"
          ? error.message.slice(0, 350)
          : "Perubahan direktori ditolak. Periksa akses cabang.",
    };
  revalidatePath("/master-data/pegawai", "layout");
  revalidatePath("/kompetensi-personil", "layout");
  return { ok: true };
}
