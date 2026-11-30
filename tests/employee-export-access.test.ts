import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import type { Role } from "@/lib/auth/permissions";
const mock = vi.hoisted(() => ({ context: vi.fn(), list: vi.fn(), workbook: vi.fn() }));
vi.mock("@/features/master-data/server", () => ({ entityContext: mock.context, listRecords: mock.list, masterClient:async()=>({}) }));
vi.mock("@/features/demographics/data",()=>({employeeDemographicData:async()=>({profiles:[],placements:[]})}));
vi.mock("@/lib/xlsx-readability", () => ({ readableXlsx: async (b: Uint8Array) => b }));
vi.mock("@/features/master-data/employee-export", async (original) => ({ ...await original<object>(), employeeDemographicsXlsx: mock.workbook }));
import { GET } from "@/app/api/employees/export/route";

function role(role: Role, branch = "DPS") { mock.context.mockResolvedValue({ entity: { key: "pegawai" }, branch: "DPS", scopes: [{ role_code: role, branch_code: branch }] }); }
describe("demographic export authorization", () => {
  beforeEach(() => { vi.resetAllMocks(); role("hrga"); mock.list.mockResolvedValue({ total: 1, rows: [{ id: "1" }] }); mock.workbook.mockResolvedValue(new Uint8Array([1])); });
  it.each(["qshe", "admin", "tester", "account_manager", "coordinator", "equipment_manager", "inspector", "branch_head"] as Role[])("rejects %s before reading employee data", async r => {
    role(r); expect((await GET(new NextRequest("https://example.invalid/api/employees/export"))).status).toBe(403); expect(mock.list).not.toHaveBeenCalled();
  });
  it("rejects roles assigned only to another branch", async () => { role("hrga", "OTHER"); expect((await GET(new NextRequest("https://example.invalid/api/employees/export"))).status).toBe(403); });
  it.each(["hrga", "super_admin"] as Role[])("allows %s with active directory filters and no shared cache", async r => {
    role(r); const response = await GET(new NextRequest("https://example.invalid/api/employees/export?branch=DPS&q=Analis&active=true&page=99&entity=pengguna"));
    expect(response.status).toBe(200); expect(response.headers.get("Cache-Control")).toBe("private, no-store");
    expect(mock.list).toHaveBeenCalledWith({ key: "pegawai" }, "DPS", { q: "Analis", active: "true", page: "1" }, undefined, 1000);
  });
  it("loads subsequent pages and keeps archive scope", async () => {
    mock.list.mockResolvedValueOnce({ total: 2, rows: [{ id: "1" }] }).mockResolvedValueOnce({ total: 2, rows: [{ id: "2" }] });
    expect((await GET(new NextRequest("https://example.invalid/api/employees/export?archived=true"))).status).toBe(200);
    expect(mock.workbook.mock.calls[0][0]).toHaveLength(2); expect(mock.list.mock.calls[1][2]).toEqual({ archived: "true", page: "2" });
  });
  it("returns an error rather than an incomplete file", async () => {
    mock.list.mockResolvedValueOnce({ total: 2, rows: [{ id: "1" }] }).mockResolvedValueOnce({ total: 2, rows: [] });
    expect((await GET(new NextRequest("https://example.invalid/api/employees/export"))).status).toBe(503); expect(mock.workbook).not.toHaveBeenCalled();
  });
  it("limits large exports and rejects unauthenticated access", async () => {
    mock.list.mockResolvedValue({ total: 10001, rows: [] }); expect((await GET(new NextRequest("https://example.invalid/api/employees/export"))).status).toBe(413);
    mock.context.mockRejectedValue(Error("Unauthorized")); expect((await GET(new NextRequest("https://example.invalid/api/employees/export"))).status).toBe(403);
  });
});
