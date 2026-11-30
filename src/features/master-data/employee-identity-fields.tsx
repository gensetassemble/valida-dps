"use client";
import { BadgeCheck, BriefcaseBusiness, Hash, UserRound } from "lucide-react";
import { Input } from "@/components/ui/input";
import { FormField } from "@/components/ui/form-field";
import { EMPLOYEE_CATEGORIES, employeeUsesNpp } from "./employee-identity";

export function EmployeeIdentityFields({ values, onChange, errors = {}, disabled = false, prefix = "" }: {
  values: Record<string, unknown>;
  onChange: (key: string, value: string) => void;
  errors?: Record<string, string | undefined>;
  disabled?: boolean;
  prefix?: string;
}) {
  const category = String(values.employment_category || "");
  const usesNpp = employeeUsesNpp(category);
  const id = (key: string) => prefix + key;
  return <div className="space-y-3">
    <fieldset disabled={disabled} className="rounded-xl border border-teal-200 bg-[#effaf9] p-3">
      <legend className="px-1 text-xs font-bold text-teal-900">1 · Pilih kategori kepegawaian</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {EMPLOYEE_CATEGORIES.map(option => <label key={option.value} className={"relative flex cursor-pointer flex-col gap-0.5 rounded-lg border px-3 py-2 transition-colors focus-within:ring-2 focus-within:ring-teal-600 " + (category === option.value ? "border-teal-600 bg-white text-teal-900 shadow-sm" : "border-transparent bg-white/70 text-slate-600 hover:border-teal-300 hover:bg-white")}>
          <span className="flex items-center justify-between gap-2 text-xs font-bold">
            {option.label}<input type="radio" name={id("employment_category")} id={category === option.value || (!category && option.value === "PT") ? id("employment_category") : undefined} value={option.value} checked={category === option.value} onChange={() => {
              onChange("employment_category", option.value);
              if (!option.numbered) onChange("npp", "");
            }} className="h-3.5 w-3.5 accent-teal-700" aria-invalid={!!errors.employment_category} aria-describedby={errors.employment_category ? id("employment_category-error") : undefined}/>
          </span>
          <span className="text-[10px] leading-snug">{option.detail}</span>
          <span className="mt-1 inline-flex items-center gap-1 text-[10px] font-semibold">{option.numbered ? <Hash size={11}/> : <BadgeCheck size={11}/>} {option.numbered ? "Dengan NPP" : "Non-NPP otomatis"}</span>
        </label>)}
      </div>
      {errors.employment_category && <p role="alert" id={id("employment_category-error")} className="mt-2 text-xs text-red-800">{errors.employment_category}</p>}
    </fieldset>
    <section className="rounded-xl border border-border p-3">
      <h3 className="mb-2 flex items-center gap-2 text-xs font-bold"><UserRound size={15} className="text-teal-700"/>2 · Lengkapi identitas</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <FormField id={id("full_name")} label="Nama lengkap" required error={errors.full_name}>
          <Input id={id("full_name")} value={String(values.full_name || "")} onChange={e => onChange("full_name", e.target.value)} disabled={disabled} maxLength={160} autoComplete="off" placeholder="Nama sesuai data HRGA" aria-invalid={!!errors.full_name} aria-describedby={errors.full_name ? id("full_name-error") : undefined}/>
        </FormField>
        <FormField id={id("npp")} label="NPP" error={errors.npp} hint={!category ? "Pilih kategori untuk menentukan penggunaan NPP." : usesNpp ? "Isi angka NPP jika sudah tersedia. Nol di depan tetap disimpan." : "Otomatis Non-NPP untuk PTT Project dan LS."}>
          <Input id={id("npp")} value={!category ? "" : usesNpp ? String(values.npp || "") : "Non-NPP"} onChange={e => { if (usesNpp) onChange("npp", e.target.value.replace(/\D/g, "")); }} disabled={disabled || !category || !usesNpp} inputMode="numeric" pattern="[0-9]*" maxLength={40} placeholder={category ? "Contoh: 00123" : "Pilih kategori dahulu"} aria-invalid={!!errors.npp} aria-describedby={id(errors.npp ? "npp-error" : "npp-hint")}/>
        </FormField>
      </div>
    </section>
    <section className="rounded-xl border border-border p-3">
      <h3 className="mb-2 flex items-center gap-2 text-xs font-bold"><BriefcaseBusiness size={15} className="text-teal-700"/>3 · Jabatan & unit organisasi</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        {[["position", "Jabatan", "Contoh: Petugas Inspeksi"], ["organization_unit", "Unit organisasi", "Contoh: Operasional HMPM"]].map(([key, label, placeholder]) => <FormField key={key} id={id(key)} label={label} error={errors[key]}>
          <Input id={id(key)} value={String(values[key] || "")} onChange={e => onChange(key, e.target.value)} disabled={disabled} maxLength={254} placeholder={placeholder} aria-invalid={!!errors[key]} aria-describedby={errors[key] ? id(key + "-error") : undefined}/>
        </FormField>)}
      </div>
    </section>
  </div>;
}
