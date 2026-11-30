import { z } from "zod";

export const EMPLOYEE_CATEGORIES = [
  { value: "PT", label: "PT", detail: "Pegawai tetap", numbered: true },
  { value: "PTT_REGULAR", label: "PTT Regular", detail: "Pegawai tidak tetap", numbered: true },
  { value: "PTT_PROJECT", label: "PTT Project", detail: "Pegawai proyek", numbered: false },
  { value: "LS", label: "LS", detail: "Labour supply", numbered: false },
] as const;

export const EMPLOYEE_IDENTITY_KEYS = ["employment_category", "full_name", "npp", "position", "organization_unit"] as const;

export function employeeUsesNpp(category: unknown) {
  return category === "PT" || category === "PTT_REGULAR";
}

const optionalText = (max: number) => z.preprocess(
  value => typeof value === "string" && !value.trim() ? null : value,
  z.string().trim().max(max).nullable(),
);

const identityShape = {
  employment_category: z.enum(["PT", "PTT_REGULAR", "PTT_PROJECT", "LS"], { error: "Pilih kategori kepegawaian terlebih dahulu." }),
  full_name: z.string().trim().min(2, "Isi nama lengkap minimal 2 karakter.").max(160),
  npp: z.preprocess(
    value => typeof value === "string" && (!value.trim() || /^non[-\s]?npp$/i.test(value.trim())) ? null : value,
    z.string().trim().regex(/^\d+$/, "NPP hanya boleh berisi angka.").max(40).nullable(),
  ),
  position: optionalText(254),
  organization_unit: optionalText(254),
};

export function checkEmployeeNpp(values: Record<string, unknown>, context: z.RefinementCtx) {
  if (!employeeUsesNpp(values.employment_category) && values.npp != null && values.npp !== "") {
    context.addIssue({ code: "custom", path: ["npp"], message: "PTT Project dan LS menggunakan Non-NPP. Kosongkan angka NPP." });
  }
}

export const employeeIdentitySchema = z.object(identityShape).strict().superRefine(checkEmployeeNpp);
