import { beforeEach, describe, it, expect, vi } from "vitest";
const mocks = vi.hoisted(() => ({ from: vi.fn(), getUser: vi.fn(), secondFactor: vi.fn(), rpc:vi.fn(),mode:vi.fn() }));
vi.mock("@/lib/auth/security", () => ({ hasSecondFactor: mocks.secondFactor }));
vi.mock("server-only", () => ({}));
vi.mock("next/headers",()=>({cookies:async()=>({get:mocks.mode})}));
vi.mock("react", () => ({ cache: (fn: unknown) => fn }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw Error("REDIRECT:" + to);
  },
}));
vi.mock("@/lib/env/public", () => ({
  getSupabaseConfig: () => ({ url: "https://example.invalid" }),
}));
vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({
    auth: { getUser: mocks.getUser },
    from: mocks.from,
    rpc: mocks.rpc,
  }),
}));
import { requireActiveUser } from "@/lib/auth/guards";
describe("application access requires an assigned active role", () => {
  let grants: Record<string, unknown>[];
  beforeEach(() => {
    grants = [];
    mocks.mode.mockReturnValue(undefined);
    mocks.rpc.mockImplementation(async (name: string) => ({ data: name === "valida_session_status" ? {active:true,session_id:"10000000-0000-4000-8000-000000000001",expires_at:"2026-12-04T02:00:00Z",server_time:"2026-12-04T00:00:00Z"} : false,error:null}));
    mocks.secondFactor.mockResolvedValue(true);
    mocks.getUser.mockResolvedValue({
      data: { user: { id: "qa-user" } },
      error: null,
    });
    mocks.from.mockImplementation((table: string) => {
      const result = () => ({
        data:
          table === "profiles"
            ? { id: "qa-user", is_active: true, branch_code: "DPS" }
            : table === "user_role_assignments"
              ? grants
              : table==="simulation_workspaces" ? (grants.some(g=>g.branch_code==="SIMDPS")?[{branch_code:"SIMDPS"}]:[]) : [{ code: "DPS", name: "QA branch" },{code:"SIMDPS",name:"Simulation"}],
        error: null,
      });
      const chain = {
        select: () => chain,
        eq: () => chain,
        is: () => chain,
        order: () => chain,
        single: async () => result(),
        then: (resolve: (r: unknown) => unknown) =>
          Promise.resolve(result()).then(resolve),
      };
      return chain;
    });
  });
  it("explains an unassigned account instead of loading a failing dashboard", async () => {
    await expect(requireActiveUser()).rejects.toThrow(
      "REDIRECT:/login?status=unassigned",
    );
  });
  it("allows a tester session using the explicitly granted branch", async () => {
    grants = [{ role_code: "tester", branch_code: "DPS" }];
    expect((await requireActiveUser()).scopes).toEqual([
      { role_code: "tester", branch_code: "DPS" },
    ]);
  });
  it("does not treat an unknown role as application access", async () => {
    grants = [{ role_code: "unknown-role", branch_code: "DPS" }];
    await expect(requireActiveUser()).rejects.toThrow(
      "REDIRECT:/login?status=unassigned",
    );
  });
  it("keeps normal reader sessions unchanged until simulation is explicitly enabled",async()=>{
    grants=[{role_code:"tester",branch_code:"DPS"},{role_code:"super_admin",branch_code:"SIMDPS"}];
    mocks.secondFactor.mockResolvedValue(false);
    const c=await requireActiveUser();expect(c.isSimulation).toBe(false);expect(c.canSimulate).toBe(true);
    expect(c.scopes).toEqual([{role_code:"tester",branch_code:"DPS"}]);
  });
  it("allows password-only simulation without combining it with DPS write scope",async()=>{
    grants=[{role_code:"tester",branch_code:"DPS"},{role_code:"super_admin",branch_code:"SIMDPS"}];
    mocks.mode.mockReturnValue({value:"true"});mocks.secondFactor.mockResolvedValue(false);
    const c=await requireActiveUser();
    expect(c.isSimulation).toBe(true);expect(c.profile.branch_code).toBe("SIMDPS");
    expect(c.scopes).toEqual([{role_code:"super_admin",branch_code:"SIMDPS"}]);
  });
  it.each(["super_admin", "admin", "qshe", "hrga", "equipment_manager"])("allows %s after password login without querying MFA", async role => {
    grants = [{ role_code: role, branch_code: "DPS" }];
    mocks.secondFactor.mockResolvedValue(false);
    expect((await requireActiveUser()).scopes).toEqual([{ role_code: role, branch_code: "DPS" }]);
    expect(mocks.secondFactor).not.toHaveBeenCalled();
  });
  it("allows a verified privileged session", async () => {
    grants = [{ role_code: "super_admin", branch_code: "DPS" }];
    expect((await requireActiveUser()).scopes[0].role_code).toBe("super_admin");
  });
  it("redirects a temporary-password account before reading business profile data",async()=>{
    const original=mocks.rpc.getMockImplementation()!;
    mocks.rpc.mockImplementation((name:string)=>name==="initial_password_change_required"?Promise.resolve({data:true,error:null}):original(name));mocks.from.mockClear();
    await expect(requireActiveUser()).rejects.toThrow("REDIRECT:/initial-password");
    expect(mocks.from).not.toHaveBeenCalled();
  });
  it("fails closed if the initial-password state cannot be checked",async()=>{
    const original=mocks.rpc.getMockImplementation()!;
    mocks.rpc.mockImplementation((name:string)=>name==="initial_password_change_required"?Promise.resolve({data:null,error:{message:"unavailable"}}):original(name));
    await expect(requireActiveUser()).rejects.toThrow("Status password awal belum dapat diperiksa");
  });
  it("rejects an idle session before any business data is read",async()=>{
    mocks.rpc.mockResolvedValue({data:{active:false},error:null});mocks.from.mockClear();
    await expect(requireActiveUser()).rejects.toThrow("REDIRECT:/auth/idle");
    expect(mocks.from).not.toHaveBeenCalled();
    expect(mocks.rpc).toHaveBeenCalledWith("valida_session_status",{touch_activity:false});
  });
});
