import { z } from "zod";

const optionalText = z.string().trim().max(250).nullable().optional();
export const placementSchema = z.object({
  kind: z.enum(["project", "labour"]), provider: optionalText, project_name: optionalText,
  contract_number: optionalText, rab_number: optionalText, spk_number: optionalText, ppbj: optionalText,
  position: optionalText, organization_unit: optionalText, notes: z.string().trim().max(2000).nullable().optional(),
  start_date: z.iso.date().nullable().optional(), end_date: z.iso.date().nullable().optional(),
}).strict().refine(p => !p.start_date || !p.end_date || p.start_date <= p.end_date, "Tanggal akhir kontrak mendahului tanggal mulai.");
export const demographicEmployeeSchema = z.object({
  full_name: z.string().trim().min(2,"Nama pegawai minimal 2 karakter.").max(160,"Nama pegawai maksimal 160 karakter."), npp: z.string().trim().min(1).max(40,"NPP maksimal 40 karakter.").optional(),
  employment_category: z.enum(["PT", "PTT_REGULAR", "PTT_PROJECT", "LS"]),
  position: optionalText, organization_unit: optionalText, gender: z.enum(["M", "F"],{error:"Isi jenis kelamin Laki-laki atau Perempuan."}).nullable().optional(),
  placements: z.array(placementSchema).max(30,"Maksimal 30 penempatan per pegawai dalam satu file."), source: z.string().max(160),
}).strict();
export const demographicInputSchema = z.array(demographicEmployeeSchema).min(1).max(500);
export type DemographicEmployee = z.infer<typeof demographicEmployeeSchema>;
export type Placement = z.infer<typeof placementSchema>;
export type DemographicChange = { field: string; before: unknown; after: unknown };
export type DemographicResult = {
  fingerprint: string; employees_added: number; employees_updated: number; placements_added: number; placements_updated: number;
  rows: { name: string; source: string; action: "added" | "updated" | "unchanged"; changes: DemographicChange[] }[];
};
