import "server-only";
import { createHash } from "node:crypto";
import ExcelJS from "exceljs";
import { parse } from "csv-parse/sync";
import { checkZip, isOleWorkbook } from "@/features/imports/workbook-security";
import { legacyWorkbook } from "@/features/equipment-sync/legacy-workbook";
import { validDate } from "@/lib/domain/validity";
import { demographicInputSchema, type DemographicEmployee, type Placement } from "./model";

export const MAX_DEMOGRAPHIC_BYTES = 5 * 1024 * 1024;
const clean = (value: unknown) => String(value ?? "").replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g, "").replace(/\s+/g, " ").trim();
const key = (value: unknown) => clean(value).normalize("NFKC").toLowerCase().replace(/[^a-z0-9]/g, "");
const aliases: Record<string, string> = {
  no: "no", nomor: "no", nama: "full_name", namapegawai: "full_name", namalengkap: "full_name", fullname: "full_name",
  npp: "npp", nrk: "npp", cabang: "branch", branch: "branch", unitorganisasi: "organization_unit", organizationunit: "organization_unit",
  empcat: "employment_category", tipepegawai: "employment_category", kategorikepegawaian: "employment_category", employmentcategory: "employment_category",
  jabatan: "position", posisipekerjaan: "position", position: "position", gender: "gender", jeniskelamin: "gender",
  nomorkontrak: "contract_number", nokontrak: "contract_number", contractnumber: "contract_number", namaproyek: "project_name", proyek: "project_name", projectname: "project_name",
  nomorrab: "rab_number", norab: "rab_number", rabnumber: "rab_number", nospk: "spk_number", nomorspk: "spk_number", spknumber: "spk_number", ppbj: "ppbj",
  tanggalawalkontrak: "start_date", tanggalmulaikontrak: "start_date", mulaikontrak: "start_date", startdate: "start_date",
  tanggalakhirkontrak: "end_date", tanggalberakhirkontrak: "end_date", akhirkontrak: "end_date", enddate: "end_date",
  penyedials: "provider", penyedia: "provider", vendor: "provider", provider: "provider", keterangan: "notes", catatan: "notes", notes: "notes",
};
const fieldName = (value:unknown) => Object.hasOwn(aliases,key(value)) ? aliases[key(value)] : "";
function sourceDate(value: unknown, location: string) {
  if (value instanceof Date && !Number.isNaN(value.valueOf())) return value.toISOString().slice(0, 10);
  if (typeof value === "number" && value > 10000 && value < 100000) return new Date(Date.UTC(1899, 11, 30) + Math.floor(value) * 86400000).toISOString().slice(0,10);
  const text = clean(value); if (validDate(text)) return text;
  const match = text.match(/^(\d{1,2})[ /.-](\d{1,2}|[a-z]+)[ /.-](\d{4})$/i);
  if (match) {
    const months: Record<string, number> = { jan:1,feb:2,mar:3,apr:4,mei:5,may:5,jun:6,jul:7,agu:8,aug:8,sep:9,okt:10,oct:10,nov:11,des:12,dec:12 };
    const month = /^\d+$/.test(match[2]) ? Number(match[2]) : months[match[2].toLowerCase().slice(0,3)];
    const iso = `${match[3]}-${String(month).padStart(2,"0")}-${match[1].padStart(2,"0")}`;
    if (validDate(iso)) return iso;
  }
  throw Error(`${location}: tanggal tidak dikenali. Gunakan tanggal Excel atau DD/MM/YYYY.`);
}
function category(value: string, sheet: string) {
  const v = key(value || sheet);
  if (v === "pt" || v === "fulltime") return "PT";
  if (["ptt", "pttregular", "pttreguler"].includes(v)) return "PTT_REGULAR";
  if (v.includes("pttproject") || v.includes("pttproyek")) return "PTT_PROJECT";
  if (v.startsWith("ls") || v.includes("laboursupply")) return "LS";
  throw Error("Tipe pegawai belum dikenali. Isi PT, PTT Reguler, PTT Project, atau LS.");
}
export async function parseDemographics(filename: string, bytes: Buffer, branch: string) {
  if (!bytes.length || bytes.length > MAX_DEMOGRAPHIC_BYTES) throw Error("Ukuran file maksimal 5 MiB.");
  const sources: { name: string; grid: unknown[][] }[] = [];
  if (/\.csv$/i.test(filename)) {
    const text = bytes.toString("utf8");
    const first = text.split(/\r?\n/).find(line => line.trim()) || "";
    sources.push({ name: "CSV", grid: parse(text, { bom:true, skip_empty_lines:true, relax_column_count:true, max_record_size:20000, delimiter: first.includes(";") && !first.includes(",") ? ";" : "," }) });
  } else if (/\.(xlsx|xls|xlsb)$/i.test(filename)) {
    let book: ExcelJS.Workbook;
    if (isOleWorkbook(bytes) || /\.xlsb$/i.test(filename)) book = legacyWorkbook(filename, bytes);
    else { checkZip(bytes); book = new ExcelJS.Workbook(); await book.xlsx.load(Uint8Array.from(bytes).buffer); }
    if (book.worksheets.length > 50) throw Error("Maksimal 50 lembar dalam satu file.");
    for (const sheet of book.worksheets) {
      if (sheet.state !== "visible" || /^(ringkasan|counta|panduan|petunjuk|riwayat)/i.test(sheet.name) || sheet.name === "Daftar Pegawai" && book.worksheets.some(s=>/^PT.*Regul|^PTT Project$/i.test(s.name))) continue;
      if (sheet.rowCount > 20000 || sheet.columnCount > 100) throw Error(`${sheet.name}: tabel terlalu besar.`);
      const grid: unknown[][] = [];
      sheet.eachRow({includeEmpty:true}, (row, i) => {
        grid[i-1] = Array.from({length:sheet.columnCount}, (_, j) => {
          const cell = row.getCell(j+1), value = cell.value;
          if (value instanceof Date || typeof value === "string" || typeof value === "number" || value === null) return value;
          if (value && typeof value === "object" && "formula" in value) return value.result ?? "";
          return cell.text;
        });
      });
      sources.push({name:sheet.name,grid});
    }
  } else throw Error("Gunakan CSV, XLSX, XLS, atau XLSB.");
  const employees = new Map<string, DemographicEmployee>(); let ignored = 0, duplicates = 0, physical = 0;
  for (const {name,grid} of sources) {
    const header = grid.slice(0,30).findIndex(row => row.some(v => fieldName(v) === "full_name") && row.some(v => ["npp","position","employment_category","project_name"].includes(fieldName(v))));
    if (header < 0) continue;
    const headers = grid[header].map(fieldName);
    if (new Set(headers.filter(Boolean)).size !== headers.filter(Boolean).length) throw Error(`${name}: judul kolom berulang.`);
    for (let index=header+1; index<grid.length; index++) {
      const row = grid[index] || [], raw = Object.fromEntries(headers.flatMap((h,j) => h ? [[h,row[j]]] : []));
      const fullName = clean(raw.full_name);
      if (!fullName || fieldName(fullName) === "full_name" || /^(jumlah|total|catatan)\b/i.test(fullName)) continue;
      if (headers.includes("no") && !/^\d+$/.test(clean(raw.no))) { ignored++; continue; }
      if (++physical > 2500) throw Error("Maksimal 2.500 baris data per file.");
      const source = `${name} baris ${index+1}`;
      if (branch === "DPS" && clean(raw.branch) && !/^(DPS|.*denpasar.*)$/i.test(clean(raw.branch))) throw Error(`${source}: cabang pada file bukan Denpasar.`);
      const values: Record<string, unknown> = {};
      for (const [field,value] of Object.entries(raw)) {
        const v = clean(value); if (!v || /^(n\/?a|non[- ]?npp|belum diisi|belum dikonfirmasi|[-–—])$/i.test(v)) continue;
        if (v.length > (field === "notes" ? 2000 : 250)) throw Error(`${source}: isian ${field} terlalu panjang.`);
        values[field] = v === "[KOSONGKAN]" ? null : ["start_date","end_date"].includes(field) ? sourceDate(value,source) : v;
      }
      const type = category(clean(raw.employment_category), name);
      if (values.gender) {
        const gender = key(values.gender); values.gender = ["l","lk","lakilaki","pria","m","male"].includes(gender) ? "M" : ["p","perempuan","wanita","f","female"].includes(gender) ? "F" : "invalid";
      }
      const employee: DemographicEmployee = {full_name:fullName,employment_category:type,placements:[],source};
      for (const field of ["npp","position","organization_unit","gender"] as const) if (field in values) Object.assign(employee,{[field]:values[field]});
      if (type === "PTT_PROJECT" || type === "LS") {
        const placement: Placement = {kind:type === "LS" ? "labour" : "project"};
        for (const field of ["provider","project_name","contract_number","rab_number","spk_number","ppbj","start_date","end_date","position","organization_unit","notes"] as const) if (field in values) Object.assign(placement,{[field]:values[field]});
        if (type === "LS" && !placement.provider && !/^LS Belum Diisi$/i.test(name)) placement.provider = name.match(/^LS[\s_-]+(.+)$/i)?.[1].trim() || undefined;
        const hasReference = type === "LS" ? Boolean(placement.provider) : Boolean(placement.project_name || placement.contract_number);
        if (hasReference) employee.placements.push(placement);
        else if (["contract_number","rab_number","spk_number","ppbj","start_date","end_date","notes"].some(k=>placement[k as keyof Placement])) throw Error(`${source}: lengkapi ${type==="LS"?"penyedia LS":"nama proyek atau nomor kontrak"} untuk menyimpan rincian penempatan.`);
      }
      const identity = fullName.normalize("NFKC").toLocaleLowerCase("id"), existing = employees.get(identity);
      if (existing) {
        for (const field of ["employment_category","npp","position","organization_unit","gender"] as const) {
          if (field in employee && field in existing && existing[field] !== employee[field]) throw Error(`${source}: data ${fullName} bertentangan dengan baris lain. Samakan identitas sebelum impor.`);
          if (field in employee) Object.assign(existing,{[field]:employee[field]});
        }
        for (const placement of employee.placements) {
          const identity=(p:Placement)=>JSON.stringify([p.kind,clean(p.provider).toLowerCase(),p.contract_number?clean(p.contract_number).toLowerCase():`${clean(p.project_name).toLowerCase()}|${clean(p.spk_number).toLowerCase()}|${p.start_date||""}`]);
          const old=existing.placements.find(p=>identity(p)===identity(placement));
          if(old){
            for(const field of Object.keys(placement) as (keyof Placement)[]) if(field in old&&old[field]!==placement[field])throw Error(`${source}: rincian kontrak yang sama bertentangan. Gabungkan atau perbaiki barisnya.`);
            if(JSON.stringify(old)===JSON.stringify(placement))duplicates++;
            Object.assign(old,placement);
          }else existing.placements.push(placement);
        }
        if (!employee.placements.length) duplicates++;
      } else employees.set(identity, employee);
    }
  }
  const parsed = demographicInputSchema.safeParse([...employees.values()]);
  if (!parsed.success) {
    const first = parsed.error.issues[0], item = [...employees.values()][Number(first.path[0])];
    throw Error(item ? `${item.source}: ${first.message}` : "Tabel demografi belum ditemukan. Gunakan kolom Nama dan tipe pegawai atau nama lembar sesuai template.");
  }
  return {items:parsed.data,duplicates,ignored,hash:createHash("sha256").update(bytes).digest("hex")};
}
