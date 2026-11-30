"use client";
import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Archive, BadgeCheck, Pencil, RotateCcw, UserRoundCog } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { useToast } from "@/components/ui/toast";
import type { DataRow } from "./server";
import { manageEmployeeDirectory, saveEmployeeIdentity } from "./directory-actions";
import { EmployeeIdentityFields } from "./employee-identity-fields";
import { EMPLOYEE_IDENTITY_KEYS, employeeUsesNpp } from "./employee-identity";

export function DirectoryActionsDialog({ row, branch, compact = false, onSaved }: {
  row: DataRow; branch: string; compact?: boolean; onSaved?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState("identity");
  const [operation, setOperation] = useState("verify");
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [fields, setFields] = useState<Record<string, string | undefined>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const prefix = useId() + "-";
  const router = useRouter();
  const notify = useToast();
  const archived = !!row.archived_at;
  function done(message: string) {
    notify(message);
    setOpen(false);
    onSaved?.();
    router.refresh();
  }
  return <>
    <Button type="button" variant="outline" size={compact ? "icon" : "sm"}
      aria-label={`Kelola pegawai ${row.full_name}`} onClick={() => {
        setSection(archived ? "management" : "identity");
        setOperation(archived ? "restore" : row.verification_status === "verified" ? "archive" : "verify");
        setValues(Object.fromEntries(EMPLOYEE_IDENTITY_KEYS.map(key => [key, key === "npp" && !employeeUsesNpp(row.employment_category) ? "" : row[key] || ""])));
        setFields({}); setError(""); setOpen(true);
      }}>
      <UserRoundCog size={15}/>{!compact && "Kelola pegawai"}
    </Button>
    <Modal open={open} onOpenChange={v => { if (!busy) setOpen(v); }}
      title="Kelola pegawai" description="Perbarui data kerja atau kelola verifikasi dan arsip pegawai." size="large">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
        <div className="min-w-0"><p className="text-sm font-bold">{String(row.full_name)}</p><p className="text-[11px] text-muted-foreground">{String(row.npp || "Non-NPP")} · {String(row.organization_unit || "Unit belum diisi")}</p></div>
        <span className="rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-slate-600">{archived ? "Dalam arsip" : "Direktori pegawai"}</span>
      </div>
      <div className="mb-3 flex gap-1 rounded-xl border border-border bg-slate-50 p-1" role="group" aria-label="Bagian pengelolaan pegawai">
        {[{ id: "identity", label: "Data pegawai", icon: Pencil }, { id: "management", label: "Verifikasi & arsip", icon: Archive }].map(tab => <Button key={tab.id} type="button" variant="ghost" size="sm" aria-pressed={section === tab.id} disabled={busy || (archived && tab.id === "identity")} onClick={() => { setSection(tab.id); setError(""); }} className={"flex-1 " + (section === tab.id ? "border border-teal-200 bg-white text-teal-800 shadow-sm hover:bg-[#effaf9]" : "text-slate-600 hover:bg-[#effaf9]")}><tab.icon size={14}/>{tab.label}</Button>)}
      </div>
      {section === "identity" ? <form className="space-y-3" onSubmit={async e => {
        e.preventDefault(); e.stopPropagation(); setBusy(true); setError(""); setFields({});
        try {
          const result = await saveEmployeeIdentity({ employee: String(row.id), branch, updated_at: String(row.updated_at), details: values });
          if (result.error) {
            setError(result.error);
            if ("fields" in result && result.fields) {
              setFields(result.fields);
              requestAnimationFrame(() => document.getElementById(prefix + Object.keys(result.fields!)[0])?.focus());
            }
          } else done("Data pegawai berhasil diperbarui.");
        } catch { setError("Perubahan belum tersimpan. Silakan coba kembali."); }
        finally { setBusy(false); }
      }}>
        <EmployeeIdentityFields prefix={prefix} values={values} onChange={(key, value) => {
          setValues(current => ({ ...current, [key]: value }));
          setFields(current => ({ ...current, [key]: undefined }));
        }} errors={fields} disabled={busy}/>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-xs text-red-800">{error}</p>}
        <div className="valida-modal-actions flex justify-end gap-2 border-t border-border pt-3">
          <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>Batal</Button>
          <Button type="submit" disabled={busy}><BadgeCheck size={15}/>{busy ? "Menyimpan…" : "Simpan data pegawai"}</Button>
        </div>
      </form> : <form className="space-y-3" onSubmit={async e => {
        e.preventDefault(); e.stopPropagation();
        const f = new FormData(e.currentTarget); setBusy(true); setError("");
        try {
          const result = await manageEmployeeDirectory({ employee: String(row.id), branch, operation,
            reason: String(f.get("reason") || ""), updated_at: String(row.updated_at), confirmed: f.get("confirmed") === "on" });
          if (result.error) setError(result.error);
          else done(operation === "verify" ? "Nama pegawai terverifikasi." : operation === "restore" ? "Pegawai dipulihkan dari arsip." : "Pegawai dipindahkan ke arsip.");
        } catch { setError("Perubahan belum tersimpan. Silakan coba kembali."); }
        finally { setBusy(false); }
      }}>
        <fieldset disabled={busy} className="grid gap-2 sm:grid-cols-2">
          {(archived ? [{ id: "restore", title: "Pulihkan pegawai", note: "Kembalikan ke direktori.", icon: RotateCcw }] : [
            { id: "verify", title: "Verifikasi nama", note: row.verification_status === "verified" ? "Nama sudah terverifikasi." : "Pastikan nama dan NPP sesuai dokumen.", icon: BadgeCheck },
            { id: "archive", title: "Pindahkan ke arsip", note: "Sertifikat dan riwayat tetap tersimpan.", icon: Archive },
          ]).map(item => <label key={item.id} className={"flex items-start gap-2 rounded-xl border p-3 " + (operation === item.id ? "border-teal-500 bg-[#effaf9]" : "border-border") + (item.id === "verify" && row.verification_status === "verified" ? " opacity-60" : " cursor-pointer")}>
            <input type="radio" name="operation" checked={operation === item.id} onChange={() => setOperation(item.id)} disabled={item.id === "verify" && row.verification_status === "verified"} className="mt-1 accent-teal-700"/>
            <item.icon size={16} className="mt-0.5 shrink-0 text-teal-700"/>
            <span><strong className="block text-xs">{item.title}</strong><span className="block text-[11px] text-muted-foreground">{item.note}</span></span>
          </label>)}
        </fieldset>
        <p className="text-[11px] leading-snug text-muted-foreground">{operation === "archive" ? "Jika masih memiliki akun login aktif, minta Super Admin mengelola akun tersebut terlebih dahulu." : operation === "restore" ? "Pemulihan tidak mengaktifkan akun login atau mengubah status kepegawaian." : "Verifikasi ini memeriksa identitas pegawai, bukan sertifikatnya."}</p>
        <label className="grid gap-1 text-xs font-semibold">{operation === "verify" ? "Dasar verifikasi" : "Alasan"}<textarea name="reason" required minLength={8} maxLength={2000} disabled={busy} placeholder="Tuliskan alasan singkat sesuai dokumen HRGA…" className="min-h-20 rounded-lg border border-input p-2 text-sm"/></label>
        <label className="flex items-start gap-2 text-xs"><input type="checkbox" name="confirmed" required disabled={busy} className="mt-0.5 accent-teal-700"/>Saya sudah memeriksa data dan menyetujui tindakan ini.</label>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-2 text-xs text-red-800">{error}</p>}
        <div className="valida-modal-actions flex justify-end gap-2 border-t border-border pt-3">
          <Button type="button" variant="outline" disabled={busy} onClick={() => setOpen(false)}>Batal</Button>
          <Button type="submit" variant={operation === "archive" ? "danger" : "default"} disabled={busy}>{busy ? "Menyimpan…" : operation === "archive" ? "Pindahkan ke arsip" : operation === "restore" ? "Pulihkan pegawai" : "Verifikasi nama"}</Button>
        </div>
      </form>}
    </Modal>
  </>;
}
