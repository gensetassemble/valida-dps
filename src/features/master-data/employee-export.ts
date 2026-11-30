import ExcelJS from "exceljs";
import type { DataRow, QueryParams } from "./server";

const categories: Record<string, string> = { PT: "PT", PTT_REGULAR: "PTT Regular", PTT_PROJECT: "PTT Project", LS: "LS" };
const statuses: Record<string, string> = { active: "Aktif", inactive: "Tidak Aktif", unknown: "Belum dikonfirmasi" };
const verifications: Record<string, string> = { verified: "Terverifikasi", unverified: "Belum diverifikasi", pending: "Menunggu verifikasi", rejected: "Ditolak" };
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const missing = "Belum diisi";

export function employeeDemographics(rows: DataRow[]) {
  const dimensions = [
    ["Tipe pegawai", (r: DataRow) => categories[text(r.employment_category)] || "Belum dikonfirmasi"],
    ["Status kepegawaian", (r: DataRow) => statuses[text(r.employment_status)] || "Belum dikonfirmasi"],
    ["Unit organisasi", (r: DataRow) => text(r.organization_unit) || missing],
    ["Jabatan", (r: DataRow) => text(r.position) || missing],
    ["Kelengkapan NPP", (r: DataRow) => text(r.npp) ? "NPP tercatat" : "Tanpa NPP"],
  ] as const;
  return dimensions.map(([dimension, label]) => {
    const counts = new Map<string, number>();
    for (const row of rows) { const key = label(row); counts.set(key, (counts.get(key) || 0) + 1); }
    return { dimension, groups: [...counts].sort(([a], [b]) => a.localeCompare(b, "id")).map(([label, count]) => ({ label, count, share: rows.length ? count / rows.length : 0 })) };
  });
}

export function employeeExportFilters(params: QueryParams) {
  return {
    ...(params.q ? { q: params.q } : {}),
    ...(params.active === "true" || params.active === "false" ? { active: params.active } : {}),
    ...(params.filter ? { filter: params.filter, value: params.value } : {}),
    ...(params.sort ? { sort: params.sort, dir: params.dir } : {}),
    ...(params.archived === "true" ? { archived: "true" } : {}),
  } satisfies QueryParams;
}

export async function employeeDemographicsXlsx(rows: DataRow[], branch: string, today: string, params: QueryParams, demographic: {profiles:DataRow[];placements:DataRow[]} = {profiles:[],placements:[]}, template = false) {
  const book = new ExcelJS.Workbook(); book.creator = "VALIDA";
  const summary = book.addWorksheet("Ringkasan Demografi");
  summary.columns = [{ width: 26 }, { width: 42 }, { width: 16 }, { width: 17 }];
  summary.addRow(["DEMOGRAFI PEGAWAI"]);
  summary.mergeCells("A1:D1"); summary.getRow(1).font = { size: 18, bold: true, color: { argb: "FF0B2545" } }; summary.getRow(1).height = 32;
  summary.addRow([`Cabang ${branch} · ${today} WITA`]); summary.mergeCells("A2:D2");
  summary.addRow([params.archived === "true" ? "Cakupan: arsip pegawai sesuai filter" : "Cakupan: direktori pegawai sesuai filter"]); summary.mergeCells("A3:D3");
  summary.addRow(["Total pegawai", rows.length]);
  summary.addRow(["Satu baris detail mewakili satu pegawai. Jumlah sertifikat tidak dihitung sebagai jumlah pegawai."]); summary.mergeCells("A5:D5"); summary.getRow(5).height = 32;
  summary.addRow(["Ringkasan menggunakan tipe, status, unit, jabatan, dan kelengkapan NPP yang tercatat di direktori."]); summary.mergeCells("A6:D6"); summary.getRow(6).height = 32;
  const filters = [params.q ? `Pencarian: ${params.q}` : "", params.active === "true" ? "Rekaman aktif" : params.active === "false" ? "Rekaman nonaktif" : "",
    params.filter && params.value ? `${({ employment_category: "Tipe pegawai", employment_status: "Status kepegawaian", verification_status: "Verifikasi" } as Record<string,string>)[params.filter] || "Kategori"}: ${categories[params.value] || statuses[params.value] || verifications[params.value] || params.value}` : ""].filter(Boolean).join("; ");
  summary.addRow(["Filter yang digunakan", filters || "Semua pegawai pada daftar ini"]); summary.mergeCells("B7:D7"); summary.getRow(7).height = 34;
  summary.addRow([]);
  summary.addRow(["Kelompok", "Kategori", "Jumlah pegawai", "Persentase"]);
  for (const { dimension, groups } of employeeDemographics(rows)) {
    for (const group of groups) summary.addRow([dimension, group.label, group.count, group.share]);
  }
  const people = new Map(rows.map(row=>[String(row.id),row]));
  for(const [dimension,field,kind] of [["Proyek","project_name","project"],["Penyedia LS","provider","labour"]] as const) {
    const groups=new Map<string,Set<string>>();
    for(const placement of demographic.placements) {
      const employee=people.get(String(placement.employee_id));
      if(!employee || placement.kind!==kind || employee.employment_category!==(kind==="project"?"PTT_PROJECT":"LS"))continue;
      const label=text(placement[field])||missing; if(!groups.has(label))groups.set(label,new Set());groups.get(label)!.add(String(placement.employee_id));
    }
    for(const [label,ids] of groups)summary.addRow([dimension,label,ids.size,rows.length?ids.size/rows.length:0]);
  }
  summary.getColumn(4).numFmt = "0.0%";
  summary.views = [{ state: "frozen", ySplit: 9 }];
  const detail = book.addWorksheet("Daftar Pegawai", { views: [{ state: "frozen", ySplit: 1, xSplit: 2 }] });
  detail.columns = [
    { header: "No.", width: 7 }, { header: "Nama pegawai", width: 35 }, { header: "Tipe pegawai", width: 20 },
    { header: "NPP", width: 20 }, { header: "Jabatan", width: 32 }, { header: "Unit organisasi", width: 30 },
    { header: "Status kepegawaian", width: 24 }, { header: "Status rekaman", width: 20 }, { header: "Verifikasi", width: 24 },
  ];
  for (const [index, row] of rows.entries()) detail.addRow([
    index + 1, text(row.full_name), categories[text(row.employment_category)] || "Belum dikonfirmasi", text(row.npp) || (["LS", "PTT_PROJECT"].includes(text(row.employment_category)) ? "Non-NPP" : missing),
    text(row.position) || missing, text(row.organization_unit) || missing, statuses[text(row.employment_status)] || "Belum dikonfirmasi",
    row.is_active === true ? "Aktif" : "Nonaktif", verifications[text(row.verification_status)] || "Belum dikonfirmasi",
  ]);
  detail.getColumn(4).numFmt = "@";
  detail.autoFilter = { from: "A1", to: "I1" };
  for (const [sheet, header] of [[summary, 9], [detail, 1]] as const) {
    sheet.eachRow((row) => { row.alignment = { vertical: "middle", wrapText: true }; if (row.number >= header) row.height = 32; });
    sheet.getRow(header).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(header).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF0B2545" } };
    sheet.pageSetup = { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 };
  }
  addCategorySheets(book,rows,branch,demographic);
  if(template){book.removeWorksheet(summary.id);book.removeWorksheet(detail.id);}
  return new Uint8Array(await book.xlsx.writeBuffer());
}

function addCategorySheets(book:ExcelJS.Workbook,rows:DataRow[],branch:string,demographic:{profiles:DataRow[];placements:DataRow[]}) {
  const genders=new Map(demographic.profiles.map(r=>[String(r.employee_id),r.gender]));
  const byEmployee=new Map<string,DataRow[]>();
  for(const placement of demographic.placements){const id=String(placement.employee_id);if(!byEmployee.has(id))byEmployee.set(id,[]);byEmployee.get(id)!.push(placement);}
  function sheet(name:string,headers:string[],widths:number[],data:unknown[][],textColumns:number[],dateColumns:number[]=[]) {
    let title=name.replace(/[\\/*?:[\]]/g," ").slice(0,31)||"LS";const root=title;let suffix=1;
    while(book.getWorksheet(title)){const end=` ${++suffix}`;title=root.slice(0,31-end.length)+end;}
    const s=book.addWorksheet(title,{views:[{state:"frozen",ySplit:1}]});
    s.columns=headers.map((header,i)=>({header,width:widths[i]||24}));
    for(const values of data)s.addRow(values);
    for(const col of textColumns)s.getColumn(col).numFmt="@";
    for(const col of dateColumns)s.getColumn(col).numFmt="dd mmm yyyy";
    s.getRow(1).font={bold:true,color:{argb:"FFFFFFFF"}};s.getRow(1).fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF0B2545"}};
    s.eachRow(r=>{r.height=32;r.alignment={vertical:"middle",wrapText:true};});s.autoFilter={from:{row:1,column:1},to:{row:1,column:headers.length}};
    s.pageSetup={paperSize:9,orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0};
  }
  const asDate=(v:unknown)=>typeof v==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(v)?new Date(`${v}T00:00:00Z`):null;
  sheet("PT & PTT Reguler",["No","Cabang","Unit Organisasi","NRK","Nama","EMPCAT","Jabatan","Gender"],[7,16,30,16,35,20,35,20],
    rows.filter(r=>["PT","PTT_REGULAR"].includes(String(r.employment_category))).map((r,i)=>[i+1,branch,text(r.organization_unit),text(r.npp),text(r.full_name),r.employment_category==="PT"?"PT":"PTT Reguler",text(r.position),genders.get(String(r.id))==="M"?"Laki-laki":genders.get(String(r.id))==="F"?"Perempuan":""]),[4]);
  const projects:unknown[][]=[];let index=0;
  for(const r of rows.filter(r=>r.employment_category==="PTT_PROJECT")) {
    const placements=byEmployee.get(String(r.id))?.filter(p=>p.kind==="project")||[];
    for(const p of placements.length?placements:[{}])projects.push([++index,text(r.full_name),text(r.npp)||"Non-NPP",p.contract_number||"",p.project_name||"",p.rab_number||"",asDate(p.start_date),asDate(p.end_date),p.notes||""]);
  }
  sheet("PTT Project",["No","Nama","NPP","Nomor Kontrak","Nama Proyek","Nomor RAB","Tanggal Awal Kontrak","Tanggal Akhir Kontrak","Keterangan"],[7,35,16,32,45,30,24,24,40],projects,[3,4,6],[7,8]);
  const providers=new Map<string,unknown[][]>([["Episi",[]],["Wisesa",[]]]);
  for(const r of rows.filter(r=>r.employment_category==="LS")) {
    const placements=byEmployee.get(String(r.id))?.filter(p=>p.kind==="labour")||[];
    for(const p of placements.length?placements:[{}]) {
      const provider=text(p.provider)||"Belum Diisi";
      const existing=[...providers.keys()].find(v=>v.toLowerCase()===provider.toLowerCase())||provider;
      if(!providers.has(existing))providers.set(existing,[]);const data=providers.get(existing)!;
      data.push([data.length+1,text(r.npp)||"Non-NPP",text(r.full_name),p.position||text(r.position),p.spk_number||"",p.ppbj||"",p.provider||"",p.contract_number||"",asDate(p.start_date),asDate(p.end_date),p.notes||""]);
    }
  }
  for(const [provider,data] of providers) sheet(`LS ${provider}`,["No","NPP","Nama","Posisi Pekerjaan","No SPK","PPBJ","Penyedia LS","Nomor Kontrak","Tanggal Awal Kontrak","Tanggal Akhir Kontrak","Keterangan"],[7,16,35,35,30,30,28,30,24,24,40],data,[2,5,6,8],[9,10]);
}
