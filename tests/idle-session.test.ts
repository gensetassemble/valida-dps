import { describe, expect, it, vi } from "vitest";
import type { SupabaseClient } from "@supabase/supabase-js";
vi.mock("server-only",()=>({}));
import { IDLE_TIMEOUT_MS, activeSession } from "@/lib/auth/idle-policy";
import { checkIdleSession } from "@/lib/auth/idle-session";
export const state={active:true,session_id:"10000000-0000-4000-8000-000000000001",expires_at:"2026-12-04T02:00:00Z",server_time:"2026-12-04T00:00:00Z"};
describe("two-hour idle session policy",()=>{
 it("requires exactly two hours and validates server deadlines",()=>{
   expect(IDLE_TIMEOUT_MS).toBe(7_200_000);expect(activeSession(state)).toEqual(state);
   for(const value of [null,{active:false},{...state,session_id:"forged"},{...state,expires_at:"invalid"},{...state,server_time:"invalid"}])expect(activeSession(value)).toBeNull();
 });
 it("does not extend checks; only explicit activity is passed to the database",async()=>{
   const rpc=vi.fn().mockResolvedValue({data:state,error:null});const db={rpc} as unknown as SupabaseClient;
   expect(await checkIdleSession(db)).toEqual(state);expect(rpc).toHaveBeenLastCalledWith("valida_session_status",{touch_activity:false});
   await checkIdleSession(db,true);expect(rpc).toHaveBeenLastCalledWith("valida_session_status",{touch_activity:true});
   rpc.mockResolvedValue({data:{active:false},error:null});expect(await checkIdleSession(db,true)).toBeNull();
   rpc.mockResolvedValue({data:null,error:{message:"unavailable"}});await expect(checkIdleSession(db)).rejects.toThrow("Sesi login belum dapat diperiksa");
 });
});
