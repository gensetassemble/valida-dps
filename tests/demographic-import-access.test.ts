import {beforeEach,describe,expect,it,vi} from "vitest";
import {NextRequest} from "next/server";
import type {Role} from "@/lib/auth/permissions";
const mock=vi.hoisted(()=>({context:vi.fn(),rpc:vi.fn(),parse:vi.fn(),revalidate:vi.fn()}));
vi.mock("server-only",()=>({}));
vi.mock("@/features/master-data/server",()=>({entityContext:mock.context,masterClient:async()=>({rpc:mock.rpc})}));
vi.mock("@/features/demographics/parser",()=>({MAX_DEMOGRAPHIC_BYTES:5*1024*1024,parseDemographics:mock.parse}));
vi.mock("next/cache",()=>({revalidatePath:mock.revalidate}));
import {POST} from "@/app/api/employees/import/route";
import {GET} from "@/app/api/employees/template/route";
function request(operation="preview",fingerprint="",confirmed="",fileHash="") {const f=new FormData();f.set("branch","DPS");f.set("operation",operation);f.set("file",new File(["data"],"data.csv"));f.set("fingerprint",fingerprint);f.set("confirmed",confirmed);f.set("fileHash",fileHash);return new NextRequest("https://example.invalid/api/employees/import",{method:"POST",body:f,headers:{origin:"https://example.invalid"}});}
function role(r:Role,branch="DPS"){mock.context.mockResolvedValue({branch:"DPS",scopes:[{role_code:r,branch_code:branch}]});}
describe("demographic import and template gates",()=>{
 beforeEach(()=>{vi.resetAllMocks();role("hrga");mock.parse.mockResolvedValue({items:[{full_name:"Test"}],hash:"a".repeat(64),duplicates:0,ignored:0});mock.rpc.mockResolvedValue({data:{fingerprint:"b".repeat(32),rows:[]},error:null});});
 it.each(["admin","tester","qshe","account_manager","equipment_manager","coordinator","inspector","branch_head"] as Role[])("denies %s before parsing file",async r=>{role(r);expect((await POST(request())).status).toBe(403);expect(mock.parse).not.toHaveBeenCalled();expect((await GET(new NextRequest("https://example.invalid/api/employees/template"))).status).toBe(403);});
 it("requires an active role on the same branch and rejects untrusted origins",async()=>{
  role("hrga","OTHER");expect((await POST(request())).status).toBe(403);
  const r=request();r.headers.set("origin","https://malicious.invalid");expect((await POST(r)).status).toBe(403);
 });
 it.each(["hrga","super_admin"] as Role[])("allows %s to preview without applying",async r=>{
  role(r);const response=await POST(request());expect(response.status).toBe(200);expect(response.headers.get("cache-control")).toBe("private, no-store");expect(mock.rpc).toHaveBeenCalledWith("preview_employee_demographics",expect.objectContaining({b:"DPS"}));expect(mock.revalidate).not.toHaveBeenCalled();
 });
 it("requires the original file and an explicitly confirmed preview",async()=>{
  expect((await POST(request("apply"))).status).toBe(409);expect(mock.rpc).not.toHaveBeenCalled();
  expect((await POST(request("apply","b".repeat(32),"yes","a".repeat(64)))).status).toBe(200);
  expect(mock.rpc).toHaveBeenCalledWith("apply_employee_demographics",expect.objectContaining({expected:"b".repeat(32),filehash:"a".repeat(64)}));
 });
 it("reports stale snapshots and database rejection without claiming success",async()=>{
  mock.rpc.mockResolvedValue({error:{code:"40001",message:"Data berubah sejak pemeriksaan"},data:null});
  const response=await POST(request("apply","b".repeat(32),"yes","a".repeat(64)));expect(response.status).toBe(409);expect(mock.revalidate).not.toHaveBeenCalled();
 });
});
