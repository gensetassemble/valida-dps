import { beforeEach, describe, expect, it, vi } from "vitest";
const mock = vi.hoisted(() => ({ guard: vi.fn(), client: vi.fn(), update: vi.fn(), eq: vi.fn(), is: vi.fn(), single: vi.fn(), revalidate: vi.fn() }));
vi.mock("@/lib/auth/guards", () => ({ requireActiveUser: mock.guard }));
vi.mock("@/features/master-data/server", () => ({ masterClient: mock.client, publicDatabaseError: () => "Ditemukan data yang sama." }));
vi.mock("next/cache", () => ({ revalidatePath: mock.revalidate }));
import { saveEmployeeIdentity } from "@/features/master-data/directory-actions";

const input = { employee: "10000000-0000-4000-8000-000000000001", branch: "DPS", updated_at: "2026-11-30T00:00:00Z", details: { full_name: "[CONTOH] Pegawai", employment_category: "PT", npp: "00007", position: "Petugas Senior", organization_unit: "Operasional" } };
describe("manual HRGA employee updates", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    mock.guard.mockResolvedValue({ scopes: [{ branch_code: "DPS", role_code: "hrga" }] });
    const query = { update: mock.update, eq: mock.eq, is: mock.is, select: vi.fn(), maybeSingle: mock.single };
    mock.update.mockReturnValue(query); mock.eq.mockReturnValue(query); mock.is.mockReturnValue(query); query.select.mockReturnValue(query);
    mock.single.mockResolvedValue({ data: { id: input.employee }, error: null });
    mock.client.mockResolvedValue({ from: vi.fn(() => query) });
  });
  it.each(["hrga", "super_admin"])("allows %s to update the same employee with version and archive guards", async role_code => {
    mock.guard.mockResolvedValue({ scopes: [{ branch_code: "DPS", role_code }] });
    expect(await saveEmployeeIdentity(input)).toEqual({ ok: true });
    expect(mock.update).toHaveBeenCalledWith(input.details);
    expect(mock.eq.mock.calls).toEqual([["id", input.employee], ["branch_code", "DPS"], ["updated_at", input.updated_at]]);
    expect(mock.is.mock.calls).toEqual([["archived_at", null], ["merged_into_employee_id", null]]);
    expect(mock.revalidate).toHaveBeenCalledWith("/master-data/pegawai", "layout");
  });
  it.each(["qshe", "tester", "coordinator", "equipment_manager", "account_manager", "admin"])("blocks %s before accessing employee records", async role_code => {
    mock.guard.mockResolvedValue({ scopes: [{ branch_code: "DPS", role_code }] });
    expect((await saveEmployeeIdentity(input)).error).toBeTruthy(); expect(mock.client).not.toHaveBeenCalled();
  });
  it("rejects a different branch and unauthenticated access", async () => {
    expect((await saveEmployeeIdentity({ ...input, branch: "OTHER" })).error).toBeTruthy(); expect(mock.client).not.toHaveBeenCalled();
    mock.guard.mockRejectedValue(Error("Unauthorized")); await expect(saveEmployeeIdentity(input)).rejects.toThrow("Unauthorized");
  });
  it("rejects forged status and LS numeric NPP before writing", async () => {
    for (const details of [{ ...input.details, is_active: false }, { ...input.details, employment_category: "LS" }])
      expect((await saveEmployeeIdentity({ ...input, details })).error).toBeTruthy();
    expect(mock.update).not.toHaveBeenCalled();
    expect(await saveEmployeeIdentity({ ...input, details: { ...input.details, employment_category: "LS", npp: "" } })).toEqual({ ok: true });
    expect(mock.update).toHaveBeenCalledWith(expect.objectContaining({ npp: null, employment_category: "LS" }));
  });
  it("does not report stale, archived, unavailable or duplicate records as saved", async () => {
    mock.single.mockResolvedValueOnce({ data: null, error: null });
    expect((await saveEmployeeIdentity(input)).error).toContain("Data sudah berubah"); expect(mock.revalidate).not.toHaveBeenCalled();
    mock.single.mockResolvedValueOnce({ data: null, error: { code: "23505" } });
    expect((await saveEmployeeIdentity(input)).error).toBeTruthy(); expect(mock.revalidate).not.toHaveBeenCalled();
  });
});
