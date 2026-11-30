import { masterClient } from "@/features/master-data/server";
import { formatBusinessDate, formatTimestamp } from "@/lib/format";
import { DEMOGRAPHIC_LABELS } from "./labels";

export async function DemographicPanel({branch,employee}:{branch:string;employee:string}) {
  const db=await masterClient();
  const [p,w,h]=await Promise.all([
    db.from("employee_demographic_profiles").select("gender").eq("branch_code",branch).eq("employee_id",employee).maybeSingle(),
    db.from("employee_work_placements").select("*").eq("branch_code",branch).eq("employee_id",employee).order("start_date",{ascending:false,nullsFirst:false}).limit(100),
    db.from("employee_demographic_history").select("id,record_type,created_at,before_values,after_values").eq("branch_code",branch).eq("employee_id",employee).order("created_at",{ascending:false}).limit(50),
  ]);
  if(p.error||w.error||h.error)return <p className="mb-3 text-xs text-red-800">Rincian demografi belum dapat dimuat. Silakan muat ulang.</p>;
  return <section className="mb-4 rounded-xl border border-border bg-white p-3"><h2 className="text-sm font-bold">Demografi dan penempatan · HRGA</h2><p className="mt-1 text-xs text-muted-foreground">Jenis kelamin: {p.data?.gender==="M"?"Laki-laki":p.data?.gender==="F"?"Perempuan":"Belum diisi"}. Perbarui melalui Impor demografi pegawai di direktori.</p>
    <div className="mt-2 max-h-72 overflow-auto space-y-2">{w.data?.map(r=><div key={r.id} className="rounded-lg border border-border p-2 text-xs"><strong>{r.kind==="project"?r.project_name||"Proyek":`LS ${r.provider||""}`}</strong><div className="mt-1 grid gap-x-4 gap-y-1 sm:grid-cols-2">{["contract_number","rab_number","spk_number","ppbj","position","organization_unit","notes"].filter(k=>r[k]).map(k=><span key={k}>{DEMOGRAPHIC_LABELS[k]}: {String(r[k])}</span>)}<span>Mulai: {r.start_date?formatBusinessDate(r.start_date):"Belum diisi"}</span><span>Berakhir: {r.end_date?formatBusinessDate(r.end_date):"Belum diisi"}</span></div></div>)||null}{!w.data?.length&&<p className="text-xs text-muted-foreground">Belum ada data kontrak atau penempatan.</p>}</div>
    {!!h.data?.length&&<details className="mt-2 border-t border-border pt-2 text-xs"><summary className="cursor-pointer font-semibold">Riwayat perubahan demografi</summary><ol className="mt-2 max-h-56 overflow-auto space-y-2">{h.data.map(event=><li key={event.id}>{formatTimestamp(event.created_at)} · {event.record_type==="employee_work_placements"?"Penempatan":"Jenis kelamin"}<div className="mt-1 text-muted-foreground">{Object.entries(event.after_values||{}).filter(([k,v])=>k in DEMOGRAPHIC_LABELS&&v).map(([k,v])=>`${DEMOGRAPHIC_LABELS[k]}: ${String(v)}`).join(" · ")}</div></li>)}</ol></details>}
  </section>;
}
