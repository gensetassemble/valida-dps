"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, BookOpen, CheckCircle2, ChevronRight, FilePenLine, FileUp, Info, LockKeyhole, Search, Settings2, ShieldCheck, Workflow, X, ChartNoAxesCombined } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROLE_LABELS, isRole, type Role, type Scope } from "@/lib/auth/permissions";
import { GUIDE_MODULES, GUIDE_ROLE_OPTIONS, ROLE_GUIDES, accountGuideRoles, defaultGuideRole, canOpenGuideLink, guideHref, searchGuideModules, type GuideModuleId } from "./content";
import styles from "./guide.module.css";

const groupIcons = { Dasar: BookOpen, Pengelolaan: FilePenLine, Impor: FileUp, "Tindak lanjut": Workflow, Pemeriksaan: ShieldCheck, Pelaporan: ChartNoAxesCombined, Administrasi: Settings2 };

export function GuidePage({ scopes, branch, canSimulate, isSimulation }: { scopes: Scope[]; branch: string; canSimulate: boolean; isSimulation: boolean }) {
  const params = useSearchParams(), path = usePathname();
  const ownRoles = accountGuideRoles(scopes, branch, canSimulate);
  const preferred = defaultGuideRole(ownRoles, isSimulation);
  const requestedRole = params.get("role") || "";
  const role: Role = isRole(requestedRole) ? requestedRole : preferred;
  const roleGuide = ROLE_GUIDES[role];
  const [search, setSearch] = useState("");
  const focusTask = useRef(false);
  const matches = searchGuideModules(role, search);
  const requestedTopic = params.get("topic") as GuideModuleId | null;
  const topic = requestedTopic && matches.includes(requestedTopic) ? requestedTopic : matches[0];
  const item = topic ? GUIDE_MODULES[topic] : null;
  const otherRole = !ownRoles.includes(role);
  useEffect(() => {
    if (!focusTask.current) return;
    focusTask.current = false;
    const heading = document.getElementById("guide-task-title");
    heading?.focus({ preventScroll: true });
    heading?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [role, topic]);

  function navigate(nextRole: Role, nextTopic: GuideModuleId) {
    const next = new URLSearchParams(window.location.search);
    next.set("branch", branch); next.set("role", nextRole); next.set("topic", nextTopic);
    window.history.replaceState(null, "", path + "?" + next);
  }
  function selectRole(value: Role) {
    setSearch(""); navigate(value, ROLE_GUIDES[value].modules[0]);
  }
  function selectTopic(value: GuideModuleId, focus = true) {
    focusTask.current = focus && value !== topic;
    navigate(role, value);
  }

  return <div className={styles.guide}>
    <header className={styles.header}>
      <span className={styles.headerIcon}><BookOpen size={24} aria-hidden="true"/></span>
      <div className={styles.headerText}><p className={styles.eyebrow}>PANDUAN VALIDA · {branch}</p><h1>Panduan Penggunaan</h1><p>Pilih peran dan pekerjaan Anda, lalu ikuti langkahnya sampai hasilnya terkonfirmasi.</p></div>
      {role !== preferred && <Button type="button" variant="outline" size="sm" onClick={() => selectRole(preferred)}>Kembali ke panduan saya</Button>}
    </header>

    <section className={styles.rolePicker} aria-label="Pilih panduan peran">
      <label className={styles.roleSelect} htmlFor="guide-role"><span>Panduan untuk peran</span><select id="guide-role" value={role} onChange={event => selectRole(event.target.value as Role)}>
        <optgroup label="Peran akun Anda">{GUIDE_ROLE_OPTIONS.filter(option => ownRoles.includes(option.value)).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</optgroup>
        <optgroup label="Pelajari peran lain">{GUIDE_ROLE_OPTIONS.filter(option => !ownRoles.includes(option.value)).map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</optgroup>
      </select></label>
      <div className={styles.ownRoles}><span>Peran akun saya</span><div>{ownRoles.map(own => <button key={own} type="button" data-hover="subtle" aria-pressed={role === own} onClick={() => selectRole(own)}>{ROLE_LABELS[own]}</button>)}</div></div>
    </section>
    {otherRole && <p className={styles.notice} role="status"><Info size={15} aria-hidden="true"/>Anda sedang membaca panduan peran lain. Hak akses akun tetap sama; tombol menuju modul mengikuti kewenangan akun Anda.</p>}
    {isSimulation && <p className={styles.simulation}><Info size={15} aria-hidden="true"/>Mode Simulasi sedang aktif. Panduan ini dibuka dari ruang latihan.</p>}

    <section className={styles.roleSummary} aria-labelledby="guide-role-title">
      <div className={styles.summaryHeading}><div><h2 id="guide-role-title">{roleGuide.title}</h2><p>{roleGuide.summary}</p></div><span className={styles.count}>{roleGuide.modules.length} panduan tugas</span></div>
      <p className={styles.scope}><strong>Cakupan peran:</strong> {roleGuide.scope}</p>
      <ol className={styles.flow} aria-label={`Urutan kerja ${roleGuide.title}`}>{roleGuide.flow.map((phase, index) => <li key={phase}><span>{index + 1}</span>{phase}{index < roleGuide.flow.length - 1 && <ChevronRight size={14} aria-hidden="true"/>}</li>)}</ol>
      <details className={styles.routine}><summary>Rutinitas yang disarankan</summary><ul>{roleGuide.daily.map(text => <li key={text}>{text}</li>)}</ul></details>
    </section>

    <div className={styles.layout}>
      <aside className={styles.toc} aria-label="Daftar panduan tugas">
        <div className={styles.tocHeading}><h2>Langkah kerja</h2><span aria-live="polite">{matches.length} tugas</span></div>
        <label className={styles.search}><Search size={15} aria-hidden="true"/><input aria-label="Cari tugas dalam panduan peran" value={search} onChange={event => setSearch(event.target.value)} placeholder="Cari impor, QC, perpanjangan…" maxLength={100}/>{search && <button type="button" data-hover="subtle" aria-label="Hapus pencarian panduan" onClick={() => setSearch("")}><X size={14}/></button>}</label>
        <label className={styles.mobileTopics} htmlFor="guide-topic"><span>Pilih tugas</span><select id="guide-topic" value={topic || ""} disabled={!matches.length} onChange={event => selectTopic(event.target.value as GuideModuleId, false)}>{!matches.length && <option value="">Tidak ada tugas yang cocok</option>}{matches.map(id => <option key={id} value={id}>{GUIDE_MODULES[id].title}</option>)}</select></label>
        <nav className={styles.taskList} aria-label="Pilih tugas yang ingin dipelajari">{matches.map(id => {
          const task = GUIDE_MODULES[id], Icon = groupIcons[task.group];
          return <button key={id} type="button" data-hover="subtle" aria-pressed={id === topic} aria-controls="guide-task-content" onClick={() => selectTopic(id)}><Icon size={16} aria-hidden="true"/><span>{task.title}<small>{task.group} · {task.steps.length} langkah</small></span><ChevronRight size={13} aria-hidden="true"/></button>;
        })}</nav>
        <p className={styles.tocFootnote}>Pilih tugas untuk membaca petunjuknya. Membuka panduan tidak mengubah data aplikasi.</p>
      </aside>

      <div id="guide-task-content" className={styles.content}>
        {item ? <article key={topic} aria-labelledby="guide-task-title">
          <header className={styles.taskHeader}><div className={styles.taskMeta}><span>{item.group}</span><span>{item.steps.length} langkah</span></div><h2 id="guide-task-title" tabIndex={-1}>{item.title}</h2><p>{item.summary}</p>
            <div className={styles.moduleLinks}>{item.links.map(action => canOpenGuideLink(action, scopes, branch)
              ? <Button key={action.href} asChild size="sm" variant="outline"><Link href={guideHref(action.href, branch)}>{action.label}<ArrowRight size={14} aria-hidden="true"/></Link></Button>
              : <span key={action.href} className={styles.lockedLink} title={"Kewenangan: " + action.roles.map(value => ROLE_LABELS[value]).join(", ")}><LockKeyhole size={13} aria-hidden="true"/>{action.label}<small>Sesuai kewenangan akun</small></span>)}</div>
          </header>
          {item.before.length > 0 && <section className={styles.preparation} aria-label="Persiapan"><h3>Siapkan dahulu</h3><ul>{item.before.map(text => <li key={text}>{text}</li>)}</ul></section>}
          <ol className={styles.steps} aria-label={`Langkah ${item.title}`}>{item.steps.map((entry, index) => <li key={entry.title}><span className={styles.stepNumber} aria-hidden="true">{index + 1}</span><div><h3>{entry.title}</h3><ul>{entry.instructions.map(text => <li key={text}>{text}</li>)}</ul>{entry.example && <p className={styles.example}><strong>Contoh:</strong> {entry.example}</p>}<p className={styles.stepResult}><CheckCircle2 size={13} aria-hidden="true"/>{entry.result}</p></div></li>)}</ol>
          {item.attention.length > 0 && <aside className={styles.attention} aria-label="Hal yang perlu diperhatikan"><Info size={16} aria-hidden="true"/><div><h3>Perhatikan</h3><ul>{item.attention.map(text => <li key={text}>{text}</li>)}</ul></div></aside>}
          <footer className={styles.outcome}><h3>Hasil yang diharapkan</h3><ul>{item.outcome.map(text => <li key={text}><CheckCircle2 size={15} aria-hidden="true"/>{text}</li>)}</ul><p><strong>Setelah ini:</strong> {item.next}</p></footer>
        </article> : <section className={styles.empty}><Search size={28} aria-hidden="true"/><h2>Tugas belum ditemukan</h2><p>Coba kata yang lebih singkat, misalnya “impor”, “tanggal”, atau “QC”. Anda juga dapat memilih peran lain.</p><Button type="button" variant="outline" size="sm" onClick={() => setSearch("")}>Tampilkan semua tugas peran ini</Button></section>}
        <p className={styles.footerNote}>Data yang dapat dibuka tetap mengikuti cabang, portofolio, kepemilikan rekaman, dan kewenangan akun. Gunakan modul asal untuk mencatat pekerjaan sebenarnya.</p>
      </div>
    </div>
  </div>;
}
