import {beforeEach,describe,expect,it,vi} from "vitest";
import {NextRequest} from "next/server";
const m=vi.hoisted(()=>({getUser:vi.fn(),rpc:vi.fn(),signOut:vi.fn()}));
vi.mock("server-only",()=>({}));
vi.mock("@/lib/supabase/server",()=>({createClient:async()=>({auth:{getUser:m.getUser},rpc:m.rpc})}));
vi.mock("@/lib/auth/logout",()=>({signOutCurrentDevice:m.signOut}));
import {GET,POST} from "@/app/api/auth/session/route";
import {GET as idle} from "@/app/auth/idle/route";
const state={active:true,session_id:"10000000-0000-4000-8000-000000000001",expires_at:"2026-12-04T02:00:00Z",server_time:"2026-12-04T00:00:00Z"};
describe("idle session HTTP boundary",()=>{
 beforeEach(()=>{vi.resetAllMocks();m.getUser.mockResolvedValue({data:{user:{id:"fixture"}},error:null});m.rpc.mockResolvedValue({data:state,error:null});});
 it("reads without touching activity and disables caching",async()=>{
  const r=await GET();expect(r.status).toBe(200);expect(r.headers.get("cache-control")).toBe("private, no-store");expect(m.rpc).toHaveBeenCalledWith("valida_session_status",{touch_activity:false});
 });
 it("touches activity only for a same-origin POST",async()=>{
  const r=await POST(new NextRequest("https://example.invalid/api/auth/session",{method:"POST",headers:{origin:"https://example.invalid"}}));expect(r.status).toBe(200);expect(m.rpc).toHaveBeenCalledWith("valida_session_status",{touch_activity:true});
  m.rpc.mockClear();for(const origin of [undefined,"https://outside.invalid"]){expect((await POST(new NextRequest("https://example.invalid/api/auth/session",{method:"POST",headers:origin?{origin}:{}}))).status).toBe(403);}expect(m.rpc).not.toHaveBeenCalled();
 });
 it("rejects missing or expired authentication and fails closed on outages",async()=>{
  m.rpc.mockResolvedValueOnce({data:{active:false},error:null});expect((await GET()).status).toBe(401);
  m.getUser.mockResolvedValueOnce({data:{user:null},error:null});expect((await GET()).status).toBe(401);
  m.rpc.mockResolvedValueOnce({data:null,error:{message:"offline"}});expect((await GET()).status).toBe(503);
 });
 it("rechecks other-tab activity instead of logging out a still active device",async()=>{
  const r=await idle(new NextRequest("https://example.invalid/auth/idle"));expect(r.status).toBe(303);expect(r.headers.get("location")).toBe("https://example.invalid/dashboard");expect(m.signOut).not.toHaveBeenCalled();
 });
 it("logs out the current device after timeout and explains why login is required",async()=>{
  m.rpc.mockResolvedValue({data:{active:false},error:null});const r=await idle(new NextRequest("https://example.invalid/auth/idle"));expect(r.status).toBe(303);expect(r.headers.get("location")).toBe("https://example.invalid/login?status=idle");expect(m.signOut).toHaveBeenCalledTimes(1);expect(r.headers.get("cache-control")).toContain("no-store");
 });
 it("does not log out an active session when checking fails or an external site requests it",async()=>{
  m.rpc.mockResolvedValue({data:null,error:{message:"offline"}});expect((await idle(new NextRequest("https://example.invalid/auth/idle"))).status).toBe(503);
  expect((await idle(new NextRequest("https://example.invalid/auth/idle",{headers:{"sec-fetch-site":"cross-site"}}))).status).toBe(403);expect(m.signOut).not.toHaveBeenCalled();
 });
});
