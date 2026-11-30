"use client";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FileUp, ScanLine, Check, LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { DEMOGRAPHIC_LABELS } from "./labels";
import type { DemographicResult } from "./model";

type Result = DemographicResult & {phase:"preview"|"applied";fileHash:string;duplicates:number;ignored:number};
const display = (v:unknown):string => v === null || v === undefined ? "Belum diisi" : typeof v === "object" ? Object.entries(v as Record<string,unknown>).filter(([k]) => k!=="kind").map(([k,value]) => `${DEMOGRAPHIC_LABELS[k] || k}: ${display(value)}`).join(" · ") : ({M:"Laki-laki",F:"Perempuan",PTT_REGULAR:"PTT Reguler",PTT_PROJECT:"PTT Project"}[String(v)] || String(v));
export function DemographicImportButton({branch}:{branch:string}) {
  const router=useRouter(); const [open,setOpen]=useState(false),[file,setFile]=useState<File|null>(null),[result,setResult]=useState<Result|null>(null),[error,setError]=useState(""),[busy,setBusy]=useState(false),[confirmed,setConfirmed]=useState(false);
  async function submit(event:FormEvent,operation:"preview"|"apply") {
    event.preventDefault(); if (!file || busy || operation === "apply" && !confirmed) return;
    setBusy(true);setError("");
    try {
      const form=new FormData();form.set("file",file);form.set("branch",branch);form.set("operation",operation);
      if (operation === "apply" && result) {form.set("fingerprint",result.fingerprint);form.set("fileHash",result.fileHash);form.set("confirmed","yes");}
      const response=await fetch("/api/employees/import",{method:"POST",body:form}); const data=await response.json();
      if (!response.ok) {if(response.status===409){setResult(null);setConfirmed(false);}throw Error(data.error || "Pembaruan belum dapat diproses.");}
      setResult(data);setConfirmed(false); if (operation === "apply") router.refresh();
    } catch(e) {setError(e instanceof Error?e.message:"Koneksi terputus. Periksa file kembali untuk memastikan hasil terakhir.");}
    finally {setBusy(false);}
  }
  return <><Button variant="import" onClick={()=>setOpen(true)}><FileUp aria-hidden="true"/>Impor demografi pegawai</Button>
    <Modal open={open} onOpenChange={value=>{if(!busy)setOpen(value);}} title="Impor demografi pegawai" description="Pilih file → Periksa perubahan → Terapkan pembaruan." size="large"
      footer={<>{result?.phase==="preview" ? <Button disabled={busy||!confirmed} onClick={e=>submit(e,"apply")}>{busy?<LoaderCircle className="animate-spin"/>:<Check/>}Terapkan pembaruan</Button> : <Button type="submit" form="demographic-import" disabled={!file||busy}>{busy?<LoaderCircle className="animate-spin"/>:<ScanLine/>}Periksa file</Button>}</>}>
      <form id="demographic-import" onSubmit={e=>submit(e,"preview")} className="space-y-3">
        <label className="block text-sm font-semibold">File demografi pegawai<input className="mt-1 block w-full rounded-lg border border-border p-2 font-normal" type="file" accept=".xlsx,.xls,.xlsb,.csv" disabled={busy} onChange={e=>{setFile(e.target.files?.[0]||null);setResult(null);setError("");setConfirmed(false);}}/></label>
        <p className="text-xs leading-snug text-muted-foreground">CSV / XLSX / XLS / XLSB, maksimal 5 MiB dan 500 pegawai. Lembar PT &amp; PTT Reguler, PTT Project, serta LS per penyedia ditemukan otomatis.</p>
        <div className="rounded-lg border border-teal-200 bg-[#effaf9] p-3 text-xs leading-snug"><strong>Gunakan file demografi HRGA atau hasil ekspor VALIDA.</strong> Sel kosong mempertahankan data lama; tulis [KOSONGKAN] untuk menghapus isian opsional. Nomor kontrak baru dicatat sebagai penempatan baru; koreksi tanggal pada nomor kontrak yang sama memperbarui penempatan beserta riwayatnya. Data ganda identik dilewati, data bertentangan perlu diperbaiki. Pegawai baru berstatus Belum Dikonfirmasi. Impor tidak mengubah akun, peran, password, atau masa berlaku sertifikat.</div>
        <a className="inline-block text-xs font-semibold text-primary-hover underline" href={`/api/employees/template?branch=${encodeURIComponent(branch)}`}>Unduh template demografi XLSX</a>
        {error&&<p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      </form>
      {result&&<section className="mt-3 space-y-3">
        <div role="status" className={`rounded-lg p-3 text-sm ${result.phase==="applied"?"bg-emerald-50 text-emerald-900":"bg-amber-50 text-amber-950"}`}><strong>{result.phase==="applied"?"Pembaruan berhasil disimpan.":"Periksa perubahan berikut. Data pegawai belum berubah."}</strong><p className="mt-1 text-xs">{result.employees_added} pegawai baru · {result.employees_updated} diperbarui · {result.placements_added} penempatan baru · {result.placements_updated} penempatan diperbarui{result.duplicates?` · ${result.duplicates} baris ganda dilewati`:""}</p></div>
        <div className="max-h-[42vh] overflow-auto rounded-lg border border-border"><table className="w-full text-left text-xs"><thead className="sticky top-0 bg-slate-100"><tr><th className="p-2">Pegawai</th><th className="p-2">Hasil</th><th className="p-2">Perubahan</th></tr></thead><tbody>{result.rows.map((row,index)=><tr key={`${row.source}-${index}`} className="border-t border-border align-top"><td className="p-2 font-semibold">{row.name}<span className="mt-1 block font-normal text-muted-foreground">{row.source}</span></td><td className="p-2">{{added:"Baru",updated:"Diperbarui",unchanged:"Tetap"}[row.action]}</td><td className="max-w-xl p-2">{row.changes.length?<ul className="space-y-1">{row.changes.map((change,i)=><li key={i} className="break-words"><strong>{DEMOGRAPHIC_LABELS[change.field]||change.field}</strong>: {display(change.before)} → {display(change.after)}</li>)}</ul>:"Tidak ada perubahan"}</td></tr>)}</tbody></table></div>
        {result.phase==="preview"&&<label className="flex items-start gap-2 text-xs"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>Saya telah memeriksa identitas, tipe pegawai, dan perubahan kontrak atau penempatan di atas.</label>}
      </section>}
    </Modal></>;
}
