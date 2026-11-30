import { describe,expect,it,vi } from "vitest";
import ExcelJS from "exceljs";
import {utils,write} from "xlsx";
vi.mock("server-only",()=>({}));
import { parseDemographics } from "@/features/demographics/parser";
import { employeeDemographicsXlsx } from "@/features/master-data/employee-export";
async function workbook() {
 const b=new ExcelJS.Workbook();
 const staff=b.addWorksheet("PT & PTT Reguler");staff.addRows([["No","CABANG","UNIT ORGANISASI","NRK","NAMA","EMPCAT","JABATAN","GENDER"],[1,"DPS","LAB","00123","Pegawai Tetap","PT","Analis","L"]]);
 const projects=b.addWorksheet("PTT Project");projects.addRows([["LAPORAN"],["No","Nama","NPP","Nomor Kontrak","Nama Proyek","Nomor RAB","Tanggal Awal Kontrak","Tanggal Akhir Kontrak"],[1,"Pegawai Proyek","Non-NPP","K-1","Proyek A","RAB-1",new Date("2026-01-01Z"),new Date("2026-12-31Z")],[2,"Pegawai Proyek","","K-2","Proyek B","RAB-2","01/01/2027","31/12/2027"]]);
 const ls=b.addWorksheet("LS Episi");ls.addRows([["No","NPP","Nama","Posisi Pekerjaan","No SPK","PPBJ"],[1,"","Pegawai LS","Petugas","SPK-1","PPBJ-1"]]);
 const summary=b.addWorksheet("CountA");summary.addRow(["Nama","NPP"]);summary.addRow(["Bukan Pegawai","99999"]);
 return b;
}
describe("demographic file parsing",()=>{
 it("detects sheets and contracts, preserves NPP, and skips summaries",async()=>{
  const result=await parseDemographics("data.xlsx",Buffer.from(await (await workbook()).xlsx.writeBuffer()),"DPS");
  expect(result.items).toHaveLength(3);expect(result.items[0].npp).toBe("00123");expect(result.items[0].gender).toBe("M");
  expect(result.items[1].placements).toHaveLength(2);expect(result.items[1].placements[0].start_date).toBe("2026-01-01");expect(result.items[2].placements[0].provider).toBe("Episi");
 });
 it("skips repeated headers, totals and blank formatted rows",async()=>{
  const b=await workbook(),s=b.getWorksheet("LS Episi")!;s.addRow(["No","NPP","Nama","Posisi Pekerjaan","No SPK","PPBJ"]);s.addRow(["",null,"JUMLAH PEGAWAI",2]);s.getCell("G1000").fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFFFFFFF"}};
  expect((await parseDemographics("data.xlsx",Buffer.from(await b.xlsx.writeBuffer()),"DPS")).items).toHaveLength(3);
 });
 it("merges exact duplicate rows but rejects conflicting contract dates",async()=>{
  const b=await workbook(),s=b.getWorksheet("PTT Project")!;
  s.addRow([3,"Pegawai Proyek","","K-1","Proyek A","RAB-1",new Date("2026-01-01Z"),new Date("2026-12-31Z")]);
  expect((await parseDemographics("data.xlsx",Buffer.from(await b.xlsx.writeBuffer()),"DPS")).duplicates).toBe(1);
  s.addRow([4,"Pegawai Proyek","","K-1","Proyek A","RAB-1","01/01/2026","30/12/2026"]);
  await expect(parseDemographics("data.xlsx",Buffer.from(await b.xlsx.writeBuffer()),"DPS")).rejects.toThrow("bertentangan");
 });
 it("preserves empty fields and supports explicit optional clearing",async()=>{
  const data=Buffer.from('Nama,NPP,Tipe Pegawai,Jabatan,Unit Organisasi,Jenis Kelamin\nPegawai Tetap,00123,PT,[KOSONGKAN],,Perempuan');
  const r=await parseDemographics("data.csv",data,"DPS");expect(r.items[0]).toMatchObject({position:null,gender:"F"});expect(r.items[0]).not.toHaveProperty("organization_unit");
 });
 it("rejects wrong branch, ambiguous identity rows and invalid dates",async()=>{
  await expect(parseDemographics("data.csv",Buffer.from('Nama,NPP,Tipe Pegawai,Cabang\nPegawai A,00123,PT,Surabaya'),"DPS")).rejects.toThrow("cabang");
  await expect(parseDemographics("data.csv",Buffer.from('Nama,NPP,Tipe Pegawai\nPegawai A,00123,PT\nPegawai A,00124,PT'),"DPS")).rejects.toThrow("bertentangan");
  await expect(parseDemographics("data.csv",Buffer.from('Nama,Tipe Pegawai,Nama Proyek,Tanggal Awal Kontrak\nPegawai A,PTT Project,Proyek A,31/02/2026'),"DPS")).rejects.toThrow("tanggal");
 });
 it.each(["xls","xlsb"] as const)("reads %s without executing workbook code",async extension=>{
  const b=utils.book_new();utils.book_append_sheet(b,utils.aoa_to_sheet([["No","Nama","NPP","Tipe Pegawai"],[1,"Pegawai A","00123","PT"]]),"Pegawai");
  const result=await parseDemographics(`data.${extension}`,Buffer.from(write(b,{type:"buffer",bookType:extension==="xls"?"biff8":"xlsb"})),"DPS");expect(result.items[0].npp).toBe("00123");
 });
 it("round trips categorized exports without duplicate staff",async()=>{
  const original=await parseDemographics("data.xlsx",Buffer.from(await (await workbook()).xlsx.writeBuffer()),"DPS");
  const rows=original.items.map((r,i)=>({...r,id:String(i),is_active:true,employment_status:"active"}));
  const bytes=await employeeDemographicsXlsx(rows,"DPS","2026-11-30",{}, {profiles:rows.map(r=>({employee_id:r.id,gender:r.gender})),placements:rows.flatMap(r=>r.placements.map(p=>({...p,employee_id:r.id})))});
  const parsed=await parseDemographics("data.xlsx",Buffer.from(bytes),"DPS");expect(parsed.items).toHaveLength(3);expect(parsed.items.find(r=>r.employment_category==="PTT_PROJECT")?.placements).toHaveLength(2);
 });
 it("produces a blank template with expected category sheets",async()=>{
  const b=new ExcelJS.Workbook();await b.xlsx.load(Uint8Array.from(await employeeDemographicsXlsx([],"DPS","2026-11-30",{}, {profiles:[],placements:[]},true)).buffer);
  expect(b.worksheets.map(s=>s.name)).toEqual(["PT & PTT Reguler","PTT Project","LS Episi","LS Wisesa"]);for(const s of b.worksheets)expect(s.rowCount).toBe(1);
 });
});
