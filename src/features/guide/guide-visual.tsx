import type { ReactNode } from "react";
import Image from "next/image";
import { Bell, Check, ChevronDown, FileDown, FileUp, FolderOpen, LayoutDashboard, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { StatusBadge } from "@/components/ui/status-badge";
import type { GuideModuleId } from "./content";
import { visualSubject, type VisualScene } from "./visual-model";
import styles from "./visual.module.css";

function Field({ label, value = "", select = false }: { label: string; value?: string; select?: boolean }) {
  return <label className={styles.field}><span>{label}</span><span className={styles.fieldInput}><Input readOnly tabIndex={-1} value={value}/>{select && <ChevronDown size={12}/>}</span></label>;
}
function Action({ children, tone = "outline" }: { children: ReactNode; tone?: "outline" | "default" | "import" | "export" }) {
  return <Button type="button" tabIndex={-1} size="sm" variant={tone}>{children}</Button>;
}
function Tabs({ names, active }: { names: string[]; active: string }) {
  return <div className={styles.tabs}>{names.map(name => <span key={name} data-active={name === active}>{name}</span>)}</div>;
}
function Summary({ label, value }: { label: string; value: string }) {
  return <div className={styles.stat}><small>{label}</small><strong>{value}</strong></div>;
}

/** A read-only illustration assembled from VALIDA components, never a live form. */
export function GuideVisual({ scene, number, module, topic, enlarged = false }: { scene: VisualScene; number: number; module: string; topic: GuideModuleId; enlarged?: boolean }) {
  const subject = visualSubject(module);
  const equipment = module === "Kalibrasi Alat";
  const personnel = module === "Kompetensi Personil";
  const bulkAccounts = topic === "pengguna-massal";
  const identityTask = ["pegawai", "impor-pegawai", "akun", "pengguna-massal"].includes(topic);
  const request = topic === "ajukan-kalibrasi" || topic === "proses-kalibrasi";
  const formTitle = request ? "Permintaan perbaikan / kalibrasi · UMA/197" : identityTask ? "Data pegawai" : topic === "peristiwa" ? "Catat hasil kalibrasi" : topic === "perpanjangan-personil" ? "Catat sertifikat terbaru" : `Tambah ${module.toLowerCase()}`;
  const caption = scene.kind === "login" ? "Login VALIDA" : scene.kind === "dashboard" ? "Dashboard" : scene.kind === "inbox" ? "Pusat Notifikasi" : scene.kind === "form" ? formTitle : scene.kind === "upload" ? bulkAccounts ? "Pembuatan akun massal" : `Impor pembaruan · ${identityTask ? "Master Pegawai" : module}` : scene.kind === "pipeline" ? "Pipeline Perpanjangan" : scene.kind === "master" ? "Master Data" : scene.kind === "accounts" ? "Pengaturan · Pengguna & penugasan" : scene.kind === "audit" ? "Audit Trail" : scene.kind === "mail" ? "Email Perpanjangan" : scene.kind === "report" ? "Hasil ekspor XLSX" : scene.kind === "guide" ? "Panduan Penggunaan" : scene.kind === "matrix" ? "Matriks Kompetensi" : scene.kind === "simulation" ? "Mode Simulasi" : scene.kind === "help" ? "Pemeriksaan kendala" : module;
  const spot = (id: string, children: ReactNode) => <div className={styles.spot} data-guide-spot={id} data-guide-focus={scene.focus === id ? "true" : undefined}>{scene.focus === id && <span className={styles.marker}>{number}</span>}{children}</div>;
  const dataRow = <div className={styles.dataRow}><span className={styles.recordName}>{subject}<small>{equipment ? "LATIHAN-ALAT-001" : personnel ? "NPP 00000 · PT" : "Wilayah contoh"}</small></span><span>CONTOH-001<small>Nomor sertifikat</small></span><StatusBadge value="Kritis"/></div>;
  let body: ReactNode;
  switch (scene.kind) {
    case "login":
      body = <div className={styles.login}><h3>Selamat datang di VALIDA</h3><p>Masuk untuk melanjutkan</p>{spot("credentials", <div className={styles.stack}><Field label="Email"/><Field label="Password"/></div>)}{spot("submit", <Action tone="default">Masuk</Action>)}</div>;
      break;
    case "dashboard":
      body = <>{spot("identity", <div className={styles.identity}><span>DPS</span><strong>Pengguna Contoh<small>Peran sesuai akun</small></strong></div>)}{spot("modules", <Tabs names={["Semua", "Sertifikat Klien", "Personil", "Kalibrasi Alat"]} active="Semua"/>)}{spot("priority", <div className={styles.stats}><Summary label="AMAN" value="12"/><Summary label="KRITIS" value="3"/><Summary label="EXPIRED" value="2"/></div>)}<div className={styles.panel}><strong>Segera Berakhir & Expired</strong>{dataRow}</div></>;
      break;
    case "list":
      body = <>{spot("module", <div className={styles.toolbar}><strong>{module}</strong>{personnel && <Action>Matriks Kompetensi</Action>}</div>)}{spot("export", <div className={styles.toolbar}><Action tone="import"><FileUp size={13}/>Impor Excel / CSV</Action><Action tone="export"><FileDown size={13}/>Ekspor XLSX</Action></div>)}{spot("search", <div className={styles.stack}><Field label="Cari rekaman" value={equipment ? "Hydrometer" : personnel ? "Pegawai Contoh" : "PT Contoh"}/><div className={styles.chips}><span>Masa berlaku <ChevronDown size={11}/></span><span>Filter lainnya <ChevronDown size={11}/></span><span>Reset</span></div></div>)}{spot("archive", <Tabs names={equipment ? ["Alat aktif", "Arsip alat"] : ["Sertifikat terkini", "Semua versi / arsip"]} active={scene.focus === "archive" ? equipment ? "Arsip alat" : "Semua versi / arsip" : equipment ? "Alat aktif" : "Sertifikat terkini"}/>)}{spot("add", <div className={styles.toolbar}><span>3 rekaman contoh</span><Action tone="default"><Plus size={12}/>Tambah rekaman</Action></div>)}{spot("record", <div className={styles.table}><div className={styles.tableHead}><span>Nama / objek</span><span>Sertifikat</span><span>Status</span></div>{dataRow}<div className={styles.dataRow}><span className={styles.recordName}>Contoh kedua</span><span>CONTOH-002</span><StatusBadge value="Aman"/></div></div>)}</>;
      break;
    case "record":
      body = <><div className={styles.toolbar}><strong>{subject}</strong>{spot("edit", <Action>Ubah rekaman</Action>)}</div><Tabs names={["Data sertifikat", "Perpanjangan", "Lampiran", "Catatan QC"]} active={scene.focus === "process" || scene.focus === "history" ? "Perpanjangan" : scene.focus === "documents" ? "Lampiran" : "Data sertifikat"}/>{spot("identity", <div className={styles.twoColumns}><Summary label={equipment ? "Tag-Number" : "Nama"} value={equipment ? "LATIHAN-ALAT-001" : subject}/><Summary label="Nomor sertifikat" value="CONTOH-001"/>{equipment && <Summary label="Lembaga · Jenis kalibrasi" value="Lab Cibitung · Internal ✓"/>}</div>)}{spot("dates", <div className={styles.twoColumns}><Summary label="Tanggal terbit" value="01 Nov 2026"/><Summary label="Tanggal berakhir" value="01 Nov 2027"/></div>)}{spot("process", <div className={styles.panel}><strong>{request ? "Permintaan perbaikan / kalibrasi" : "Proses perpanjangan"}</strong><div className={styles.toolbar}><StatusBadge value="Sedang Diproses"/><Action>Kelola proses</Action></div><p>Pengajuan sedang ditindaklanjuti.</p><Action>Catat sertifikat terbaru</Action></div>)}{spot("history", <div className={styles.panel}><strong>Riwayat</strong><p><Check size={13}/> Perkembangan proses dan bukti tercatat di sini.</p><small>Versi terdahulu tetap tersimpan.</small></div>)}{spot("documents", <div className={styles.document}><FolderOpen size={16}/><span>Buka Folder Sertifikat<small>Dokumen sumber · Google Drive</small></span></div>)}</>;
      break;
    case "form":
      body = <><Tabs names={["Data sertifikat", "Masa berlaku", "Catatan"]} active={scene.focus === "dates" ? "Masa berlaku" : scene.focus === "notes" ? "Catatan" : "Data sertifikat"}/>{spot("identity", <div className={styles.twoColumns}><Field label={identityTask ? "Nama pegawai" : equipment ? "Nama Barang" : personnel ? "Pegawai" : "Pelanggan"} value={identityTask ? "Pegawai Contoh" : subject} select/><Field label={identityTask ? "Tipe pegawai" : equipment ? "Tag-Number / Bagian alat" : "Jenis sertifikat"} value={identityTask ? "PTT Regular" : equipment ? "LATIHAN-ALAT-001" : "Jenis contoh"}/><Field label={identityTask ? "NPP" : "Nomor sertifikat"} value={identityTask ? "00000" : "CONTOH-002"}/>{equipment && <Field label="Lembaga kalibrasi" value="Laboratorium Cibitung · Internal"/>}</div>)}{spot("dates", <div className={styles.twoColumns}><Field label="Tanggal terbit" value="01/11/2026"/><Field label="Tanggal berakhir" value="01/11/2027"/></div>)}{spot("notes", <div className={styles.stack}><Field label={request ? "Alasan pengajuan" : "Keterangan"} value={request ? "Perlu kalibrasi ulang" : "Keterangan sesuai dokumen sumber"}/><Field label="Folder / dokumen pendukung" value="Folder Sertifikat Contoh"/></div>)}{spot("save", <div className={styles.actions}><Action>Batal</Action><Action tone="default">Simpan perubahan</Action></div>)}</>;
      break;
    case "upload":
      body = <>
        <p className={styles.notice}>File diperiksa dahulu. Data belum berubah.</p>
        {spot("template", <div className={styles.panel}><div className={styles.toolbar}><strong>{bulkAccounts ? "Template pengguna" : "Siapkan tabel pembaruan"}</strong><Action><FileDown size={13}/>Unduh template</Action></div><div className={styles.tableHead}><span>{identityTask ? "Nama" : equipment ? "Nama Barang" : "Nama / pelanggan"}</span><span>{identityTask ? "NPP" : "Nomor sertifikat"}</span><span>{bulkAccounts ? "Peran" : "Keterangan"}</span></div><div className={styles.dataRow}><span>{identityTask ? "Pegawai Contoh" : subject}</span><span>{identityTask ? "00000" : "CONTOH-002"}</span><span>{bulkAccounts ? "Sesuai tugas" : "Sesuai sumber"}</span></div></div>)}
        {spot("file", <div className={styles.stack}><Field label="File pembaruan" value="laporan-contoh.xlsx"/>{!bulkAccounts && <small>CSV / XLSX / XLS / XLSB</small>}{equipment && !identityTask && <Field label="Portofolio jika tidak tercantum dalam file" value="Otomatis dari kolom / nama sheet" select/>}<Action tone="default">{equipment && !identityTask ? "Periksa & Tampilkan Perubahan" : "Periksa file"}</Action></div>)}
        {spot("mapping", <div className={styles.panel}><strong>Cocokkan kolom</strong><div className={styles.matchRow}><span>{equipment && !identityTask ? "Tag-Number" : "Nama"}</span><span>→</span><span>{equipment && !identityTask ? "Tag alat" : "Nama pada file"}</span><Check size={13}/></div><Action>Lanjut periksa perubahan</Action></div>)}
        {spot("review", <div className={styles.panel}><strong>{bulkAccounts ? "Pratinjau akun" : "Perubahan yang ditemukan"}</strong>{identityTask ? <><div className={styles.matchRow}><span>Pegawai Contoh</span><span>·</span><strong>NPP 00000</strong></div><small>{bulkAccounts ? "Periksa email, peran, dan hasil pencocokan pegawai." : "Cocokkan identitas; jangan menggandakan pegawai yang sama."}</small></> : <><div className={styles.matchRow}><span>CONTOH-001</span><span>→</span><strong>CONTOH-002</strong></div><small>Tanggal dan nomor sertifikat berubah · periksa penyebabnya</small></>}</div>)}
        {spot("reason", <Field label="Penyebab perubahan" value={equipment ? "Kalibrasi / sertifikat baru" : "Sertifikat baru / perpanjangan"} select/>)}
        {spot("apply", <div className={styles.actions}><Action tone="default">{bulkAccounts ? "Konfirmasi pembuatan" : equipment && !identityTask ? "Konfirmasi & Terapkan" : "Terapkan pembaruan"}</Action></div>)}
        {spot("result", <p className={styles.success}><Check size={14}/>{bulkAccounts ? "Contoh hasil: 1 akun dibuat · 1 akun yang ada dilewati" : "Contoh hasil: 1 diperbarui · 1 identik dilewati"}</p>)}
      </>;
      break;
    case "inbox":
      body = <>{spot("tabs", <Tabs names={["Aktivitas", "Catatan QC"]} active={topic === "qc-response" ? "Catatan QC" : "Aktivitas"}/>)}{spot("filters", <div className={styles.chips}><span>Inbox</span><span>Arsip</span><span>Semua</span><span>Belum Dibaca</span></div>)}{spot("item", <div className={styles.panel}><div className={styles.toolbar}><Bell size={15}/><strong>{subject}</strong></div><p>{topic === "qc-response" ? "Catatan QC perlu ditindaklanjuti" : request ? "Permintaan kalibrasi masuk" : "Perpanjangan sedang diproses"}</p><Action>Lihat Sertifikat →</Action></div>)}{spot("urgent", <div className={styles.panel}><strong>Expired & Kritis</strong><div className={styles.chips}><span>Semua</span><span>Kalibrasi Alat</span><span>Personil</span><span>Klien</span></div>{dataRow}</div>)}{spot("archive", <div className={styles.actions}><Action>Tandai semua dibaca</Action><Action>Arsipkan</Action></div>)}</>;
      break;
    case "qc":
      body = <><Tabs names={["Data sertifikat", "Lampiran", "Catatan QC"]} active="Catatan QC"/>{spot("source", <div className={styles.document}><FolderOpen size={16}/><span>Buka Folder Sertifikat<small>Cocokkan isi sertifikat dengan rekaman</small></span></div>)}{spot("points", <div className={styles.panel}><strong>Catatan QC · Beberapa poin temuan</strong><Field label="1. Bagian yang perlu diperiksa" value="Nomor seri berbeda"/><Field label="Catatan" value="Cocokkan nomor seri dengan identitas alat."/><Field label="2. Bagian yang perlu diperiksa" value="Alamat belum sesuai"/><Action><Plus size={12}/>Tambah poin temuan</Action></div>)}{spot("send", <div className={styles.actions}><Action tone="default">Kirim catatan QC</Action></div>)}{spot("reply", <div className={styles.panel}><strong>Tanggapan pengelola</strong><p>Revisi dan dokumen pendukung telah diperbarui.</p></div>)}{spot("review", <Action>Minta pemeriksaan ulang</Action>)}<div className={styles.toolbar}>{spot("close", <Action tone="default">Selesaikan temuan</Action>)}{spot("reopen", <Action>Buka kembali</Action>)}</div></>;
      break;
    case "pipeline":
      body = <>{spot("columns", <div className={styles.pipeline}><div><strong>Belum Dihubungi <small>1</small></strong>{spot("card", <div className={styles.pipelineCard}><b>PT Contoh Latihan</b><p>CONTOH-001</p><StatusBadge value="Kritis"/><p>AM Contoh · Rp 1.000.000</p></div>)}</div><div><strong>Dihubungi <small>0</small></strong><p className={styles.placeholder}>Kosong</p></div><div><strong>Penawaran Terkirim</strong><p className={styles.placeholder}>Kosong</p></div></div>)}{spot("contact", <div className={styles.toolbar}><Action>Email perpanjangan</Action><Action tone="default">Catat Hasil Kontak</Action></div>)}{spot("history", <div className={styles.panel}><strong>Riwayat / ubah status</strong><p>Catatan komunikasi, penawaran, dan bukti keputusan.</p><Field label="Status perpanjangan" value="Dihubungi" select/></div>)}</>;
      break;
    case "mail":
      body = <>{spot("mode", <p className={styles.notice}>Mode Demo · Uji Internal</p>)}{spot("recipient", <div className={styles.panel}><strong>Pratinjau Email Perpanjangan</strong><Field label="Kepada" value="Penerima uji yang diizinkan"/><small>Periksa penerima sebelum pengiriman.</small></div>)}{spot("template", <div className={styles.panel}><strong>[UJI INTERNAL] Kebutuhan perpanjangan</strong><p>Yth. Bapak/Ibu Penerima Uji,</p><p>Mohon konfirmasi kebutuhan perpanjangan sertifikat CONTOH-001.</p></div>)}{spot("delivery", <div className={styles.panel}><strong>Riwayat pengiriman</strong><p>Periksa status dan bukti pengiriman di sini.</p><small>Pratinjau tidak berarti email sudah terkirim.</small></div>)}</>;
      break;
    case "report":
      body = <>{spot("sheets", <Tabs names={["Data", "Ringkasan Manajemen"]} active="Ringkasan Manajemen"/>)}{spot("summary", <div className={styles.panel}><strong>Ringkasan Manajemen · {module}</strong><div className={styles.stats}><Summary label="Aman" value="12"/><Summary label="Kritis" value="3"/><Summary label="Expired" value="2"/></div><div className={styles.chart}><span style={{ width: "70%" }}/><span style={{ width: "18%" }}/><span style={{ width: "12%" }}/></div><small>Komposisi masa berlaku · data latihan</small></div>)}{spot("portfolio", <div className={styles.panel}><strong>Rekap portofolio alat</strong><div className={styles.tableHead}><span>Portofolio</span><span>Aman</span><span>Kritis</span></div><div className={styles.dataRow}><span>LAB</span><span>8</span><span>2</span></div><div className={styles.dataRow}><span>HMPM</span><span>4</span><span>1</span></div></div>)}{spot("detail", <div className={styles.panel}><strong>Rincian sertifikat</strong>{dataRow}<small>Not Recorded: tanggal belum tercatat. Proses tidak mengubah masa berlaku.</small></div>)}</>;
      break;
    case "master":
      body = <>{spot("groups", <div className={styles.twoColumns}>{["Portofolio", "Direktori Pegawai", "Alat", "Jenis Sertifikat"].map(name => <div className={styles.masterCard} key={name}><LayoutDashboard size={16}/><strong>{name}</strong><span>→</span></div>)}</div>)}{spot("search", <Field label="Cari data yang sudah ada" value="Pegawai Contoh"/>)}{spot("identity", <div className={styles.panel}><strong>Pegawai Contoh</strong><p>NPP 00000 · PTT Regular · Aktif</p><small>Identitas direktori berbeda dari akun login.</small></div>)}{spot("assignments", <div className={styles.panel}><strong>Penetapan Koordinator / Penugasan Portofolio</strong><p>Portofolio LAB · Periode tugas aktif</p><StatusBadge value="verified"/></div>)}</>;
      break;
    case "accounts":
      body = <>{spot("identity", <div className={styles.twoColumns}><Field label="Pegawai" value="Pegawai Contoh" select/><Field label="Email" value="pegawai.contoh@example.invalid"/></div>)}{spot("roles", <div className={styles.panel}><strong>Penugasan Peran</strong><div className={styles.twoColumns}><Field label="Cabang" value="DPS"/><Field label="Peran" value="Peran sesuai tugas" select/></div><Field label="Alasan pemberian" value="Sesuai penugasan yang disetujui"/></div>)}{spot("scope", <div className={styles.panel}><strong>Cakupan tugas</strong><p>Identitas pegawai → Peran aktif → Portofolio yang ditetapkan</p><small>Hak baca dan hak mengelola diperiksa sesuai kewenangan.</small></div>)}{spot("save", <div className={styles.actions}><Action tone="default">Simpan perubahan</Action></div>)}</>;
      break;
    case "audit":
      body = <>{spot("search", <Field label="Cari perubahan" value="CONTOH-001"/>)}{spot("event", <div className={styles.panel}><strong>Rekaman diperbarui</strong><p>Pengguna Contoh · 01 Nov 2026 · 10.00 WITA</p><small>{module} · CONTOH-001</small></div>)}{spot("values", <div className={styles.twoColumns}><Summary label="Sebelum" value="CONTOH-001"/><Summary label="Sesudah" value="CONTOH-002"/></div>)}</>;
      break;
    case "matrix":
      body = <>{spot("filters", <Field label="Cari pegawai" value="Pegawai Contoh"/>)}{spot("grid", <div className={styles.panel}><div className={styles.tableHead}><span>Pegawai</span><span>Kompetensi A</span><span>Kompetensi B</span></div><div className={styles.dataRow}><span>Pegawai Contoh</span><StatusBadge value="Aman"/><StatusBadge value="Kritis"/></div></div>)}</>;
      break;
    case "simulation":
      body = <>{spot("entry", <div className={styles.actions}><Action tone="default">Mode Simulasi</Action></div>)}{spot("banner", <p className={styles.notice}>MODE SIMULASI · Ruang latihan</p>)}{spot("workspace", <div className={styles.panel}><strong>Data latihan</strong>{dataRow}<p>Uji alur dan periksa hasil pada ruang simulasi.</p></div>)}{spot("exit", <div className={styles.actions}><Action>Keluar simulasi</Action></div>)}</>;
      break;
    case "guide":
      body = <>{spot("role", <Field label="Panduan untuk peran" value="Peran akun saya" select/>)}{spot("tasks", <div className={styles.panel}><strong>Langkah kerja</strong><p>1. Mulai menggunakan VALIDA</p><p>2. Mencari dan memeriksa sertifikat</p><p>3. Membaca notifikasi</p></div>)}</>;
      break;
    case "help":
      body = <>{spot("error", <div className={styles.error}><strong>Perubahan belum tersimpan</strong><p>Periksa pesan dan kolom yang ditandai.</p><small>Jangan mengulang tanpa memeriksa hasil sebelumnya.</small></div>)}{spot("context", <div className={styles.panel}><strong>Informasi saat melaporkan kendala</strong><p>Modul · Nomor rekaman · Waktu · Langkah terakhir</p><small>Sertakan pesan yang tampil; hindari password dan data sensitif.</small></div>)}</>;
      break;
  }
  return <div className={styles.visual} data-enlarged={enlarged} data-scene={scene.kind} data-focus={scene.focus} role="img" aria-label={`Contoh tampilan ${caption}. Penanda ${number} menunjukkan bagian untuk langkah ini. Data latihan, tata letak diringkas.`}>
    <div inert aria-hidden="true">
      <div className={styles.browserBar}><span/><span/><span/><small>VALIDA · Contoh tampilan</small></div>
      <div className={styles.appBar}><Image src="/branding/valida-logo.png" alt="" width={94} height={28}/><span>Data latihan</span></div>
      <div className={styles.screen}><h3 className={styles.screenTitle}>{caption}</h3>{body}</div>
    </div>
  </div>;
}
