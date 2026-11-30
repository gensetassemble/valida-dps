import { describe, expect, it } from "vitest";
import { employeeIdentitySchema } from "@/features/master-data/employee-identity";
import { recordSchema } from "@/features/master-data/validation";
import { ENTITIES } from "@/features/master-data/registry";

const identity = { full_name: "[CONTOH] Pegawai", employment_category: "PT", npp: "00123", position: "Petugas", organization_unit: "HMPM" };
const verification = { verification_status: "pending", verification_note: "" };
describe("employee identity and category rules", () => {
  it.each(["PT", "PTT_REGULAR"])("preserves NPP leading zeroes for %s on create and edit", employment_category => {
    for (const edit of [false, true]) {
      const result = recordSchema(ENTITIES.pegawai, edit).parse({ ...identity, employment_category, ...verification });
      expect(result.npp).toBe("00123");
    }
    expect(employeeIdentitySchema.parse({ ...identity, employment_category }).npp).toBe("00123");
  });
  it.each(["PTT_PROJECT", "LS"])("stores Non-NPP as null and rejects numeric NPP for %s", employment_category => {
    for (const npp of ["", "Non-NPP", null]) {
      expect(employeeIdentitySchema.parse({ ...identity, employment_category, npp }).npp).toBeNull();
      expect(recordSchema(ENTITIES.pegawai).parse({ ...identity, employment_category, npp, ...verification }).npp).toBeNull();
    }
    expect(employeeIdentitySchema.safeParse({ ...identity, employment_category }).success).toBe(false);
    expect(recordSchema(ENTITIES.pegawai, true).safeParse({ ...identity, employment_category, ...verification }).success).toBe(false);
  });
  it("requires a category, rejects nonnumeric NPP, and permits NPP still awaiting assignment", () => {
    for (const patch of [{ employment_category: "" }, { employment_category: "PT_PROJECT" }, { npp: "12abc" }, { npp: "12-34" }])
      expect(employeeIdentitySchema.safeParse({ ...identity, ...patch }).success).toBe(false);
    expect(employeeIdentitySchema.parse({ ...identity, npp: "" }).npp).toBeNull();
  });
  it("keeps promotion on the existing employee and rejects account/status injection", () => {
    const project = employeeIdentitySchema.parse({ ...identity, employment_category: "PTT_PROJECT", npp: "" });
    expect(employeeIdentitySchema.parse({ ...project, employment_category: "PT", npp: "00007" }).npp).toBe("00007");
    for (const field of ["branch_code", "is_active", "employment_status", "role_code", "id", "verification_status"])
      expect(employeeIdentitySchema.safeParse({ ...identity, [field]: "forged" }).success).toBe(false);
  });
});
