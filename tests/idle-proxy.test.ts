import {beforeEach,describe,expect,it,vi} from "vitest";
import {NextRequest} from "next/server";
const m=vi.hoisted(()=>({claims:vi.fn(),rpc:vi.fn()}));
vi.mock("@supabase/ssr",()=>({createServerClient:()=>({auth:{getClaims:m.claims},rpc:m.rpc})}));
vi.mock("@/lib/env/public",()=>({getSupabaseConfig:()=>({url:"https://fixture.supabase.co",key:"fixture"})}));
vi.mock("@/lib/env/runtime",()=>({assertDatabaseEnvironment:()=>{}}));
import {proxy} from "@/proxy";
describe("idle proxy boundary",()=>{
 beforeEach(()=>{vi.resetAllMocks();m.claims.mockResolvedValue({data:{claims:{sub:"fixture"}},error:null});m.rpc.mockResolvedValue({data:{active:true,session_id:"10000000-0000-4000-8000-000000000001",expires_at:"2026-12-04T02:00:00Z",server_time:"2026-12-04T00:00:00Z"},error:null});});
 it("allows active requests without extending their deadline",async()=>{
  const r=await proxy(new NextRequest("https://example.invalid/dashboard"));expect(r.headers.get("x-middleware-next")).toBe("1");expect(m.rpc).toHaveBeenCalledWith("valida_session_status",{touch_activity:false});
 });
 it("blocks expired pages and server actions before they run",async()=>{
  m.rpc.mockResolvedValue({data:{active:false},error:null});
  for(const method of ["GET","POST"]){const r=await proxy(new NextRequest("https://example.invalid/kompetensi-personil",{method}));expect(r.headers.get("location")).toBe("https://example.invalid/auth/idle");expect(r.status).toBe(method==="POST"?303:307);}
 });
 it("rejects expired API calls and database errors",async()=>{
  m.rpc.mockResolvedValueOnce({data:{active:false},error:null});expect((await proxy(new NextRequest("https://example.invalid/api/imports/upload",{method:"POST"}))).status).toBe(401);
  m.rpc.mockResolvedValueOnce({data:null,error:{message:"offline"}});expect((await proxy(new NextRequest("https://example.invalid/dashboard"))).status).toBe(503);
 });
 it("does not interfere with login, recovery, or local logout",async()=>{
  for(const path of ["/login","/initial-password","/auth/callback","/auth/idle","/auth/logout"]){expect((await proxy(new NextRequest("https://example.invalid"+path))).headers.get("x-middleware-next")).toBe("1");}
  expect(m.rpc).not.toHaveBeenCalled();
 });
});
