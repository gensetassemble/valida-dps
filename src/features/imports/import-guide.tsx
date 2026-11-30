import { Check, ChevronDown, FileCheck2, Files, ScanSearch, ShieldCheck, Sparkles } from "lucide-react";

type Kind = "equipment" | "personnel" | "clients";
const content = {
  equipment: {
    title: "Dari laporan UMA ke data alat terbaru",
    prepare: "Gunakan laporan UMA/198 dari PTK atau hasil ekspor VALIDA.",
    points: [
      "Isi Nama Barang dan Tag-Number. Sertifikat baru wajib memiliki tanggal terbit.",
      "Kolom dan nama lembar boleh berbeda. Alat dicocokkan berdasarkan portofolio, tag, dan nomor seri.",
      "Sel kosong mempertahankan data lama. Gunakan [KOSONGKAN] pada keterangan bila ingin menghapusnya.",
      "Alat baru ditambahkan; alat yang tidak ada dalam file tetap disimpan. Sertifikat baru masuk ke riwayat.",
      "Baris identik dilewati. Sertifikat setiap katup tetap terpisah dalam satu alat; data yang bertentangan ditandai.",
    ],
  },
  personnel: {
    title: "Perbarui kompetensi sekaligus, tetap terkontrol",
    prepare: "Gunakan template baru, hasil ekspor kompetensi, atau tabel HRGA.",
    points: [
      "Lengkapi nama pegawai, NPP jika ada, judul lisensi, nomor sertifikat, tanggal, tautan, dan keterangan.",
      "Template memakai kolom yang sama dengan hasil ekspor. Baris bertanda [CONTOH - TIDAK DIIMPOR] dilewati otomatis.",
      "Nama lembar dan susunan kolom ditemukan otomatis. Cocokkan kolom bila judul pada file berbeda.",
      "Baris identik dilewati. Perubahan nomor atau tanggal sertifikat perlu diperiksa sebelum diterapkan.",
      "Catatan sedang dalam perpanjangan dapat membuat proses Sedang Diproses jika sertifikat masuk 90 hari terakhir atau sudah berakhir. Penyelesaian tetap memerlukan sertifikat pengganti.",
    ],
  },
  clients: {
    title: "Dari tabel pelanggan ke sertifikat terbaru",
    prepare: "Gunakan template VALIDA atau tabel sertifikat klien yang sudah ada.",
    points: [
      "Isi portofolio, pelanggan, jenis dan nomor sertifikat. Tanggal terbit wajib untuk sertifikat baru.",
      "Nama lembar dan susunan kolom ditemukan otomatis. Cocokkan kolom bila judul pada file berbeda.",
      "Baris contoh dan duplikat identik dilewati. Perubahan nomor atau tanggal sertifikat diperiksa sebelum diterapkan.",
    ],
  },
};

export function ImportGuide({ kind, phase = "upload" }: { kind: Kind; phase?: "upload" | "review" | "done" }) {
  const guide = content[kind];
  const current = phase === "done" ? 2 : phase === "review" ? 1 : 0;
  const steps = [
    { title: "Pilih file", text: guide.prepare, icon: Files, color: "bg-blue-50 text-blue-700" },
    { title: "Periksa perubahan", text: "Cek hasil pencocokan serta perubahan nomor dan tanggal.", icon: ScanSearch, color: "bg-violet-50 text-violet-700" },
    { title: "Terapkan pembaruan", text: "Simpan setelah data dan alasan perubahannya sesuai.", icon: FileCheck2, color: "bg-emerald-50 text-emerald-700" },
  ];
  return <section className="overflow-hidden rounded-xl border border-teal-200 bg-gradient-to-br from-[#effaf9] via-white to-white" aria-label="Panduan impor">
    <div className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3">
      <h3 className="flex items-center gap-2 text-xs font-bold text-teal-900"><Sparkles size={15} aria-hidden="true"/>{guide.title}</h3>
      <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-1 text-[10px] font-semibold text-teal-800"><ShieldCheck size={12} aria-hidden="true"/>Periksa sebelum disimpan</span>
    </div>
    <ol className="grid gap-2 p-3 sm:grid-cols-3">
      {steps.map((step, index) => <li key={step.title} aria-current={current === index ? "step" : undefined} className={"flex gap-2 rounded-lg border bg-white p-2.5 " + (current === index ? "border-teal-300 shadow-sm" : "border-slate-100")}>
        <span className={"mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg " + step.color}>{index < current ? <Check size={16} aria-hidden="true"/> : <step.icon size={16} aria-hidden="true"/>}</span>
        <div><p className="text-xs font-bold">{index + 1}. {step.title}</p><p className="mt-0.5 text-[11px] leading-snug text-slate-600">{step.text}</p></div>
      </li>)}
    </ol>
    <details className="border-t border-teal-100 px-3 py-2 text-xs">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-2 font-semibold text-teal-800 hover:text-teal-950">Tips pengisian & pencocokan data<ChevronDown size={14} aria-hidden="true"/></summary>
      <ul className="mt-2 list-disc space-y-1 pl-4 leading-snug text-slate-600">{guide.points.map(point => <li key={point}>{point}</li>)}</ul>
    </details>
  </section>;
}
