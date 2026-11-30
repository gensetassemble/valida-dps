import { describe, expect, it } from "vitest";
import { ALL_ROLES, type Scope } from "@/lib/auth/permissions";
import { GUIDE_MODULES, ROLE_GUIDES, accountGuideRoles, defaultGuideRole, canOpenGuideLink, guideHref, searchGuideModules } from "@/features/guide/content";
import { IMPORT_ROLES_BY_DOMAIN } from "@/features/imports/access";

describe("role guide coverage", () => {
  it("provides a guide for every real application role and uses every task", () => {
    expect(Object.keys(ROLE_GUIDES).sort()).toEqual([...ALL_ROLES].sort());
    const used = new Set(Object.values(ROLE_GUIDES).flatMap(guide => guide.modules));
    expect([...used].sort()).toEqual(Object.keys(GUIDE_MODULES).sort());
  });
  it.each(ALL_ROLES)("provides a complete flow and practical instructions for %s", role => {
    const guide = ROLE_GUIDES[role];
    expect(guide.scope.length).toBeGreaterThan(20);
    expect(guide.flow.length).toBeGreaterThanOrEqual(4);
    expect(guide.daily.length).toBeGreaterThanOrEqual(3);
    expect(new Set(guide.modules).size).toBe(guide.modules.length);
    expect(guide.modules).toContain("mulai");
    expect(guide.modules).toContain("notifikasi");
    expect(guide.modules).toContain("bantuan");
    for (const id of guide.modules) {
      const item = GUIDE_MODULES[id];
      expect(item).toBeDefined();
      expect(item.steps.length).toBeGreaterThanOrEqual(3);
      expect(item.outcome.length).toBeGreaterThan(0);
      for (const step of item.steps) {
        expect(step.instructions.length).toBeGreaterThanOrEqual(2);
        expect(step.result.length).toBeGreaterThan(10);
      }
    }
  });
  it("keeps role-specific import task permissions aligned with actual import roles", () => {
    expect(GUIDE_MODULES["impor-klien"].links[0].roles).toEqual(IMPORT_ROLES_BY_DOMAIN.clients);
    expect(GUIDE_MODULES["impor-personil"].links[0].roles).toEqual(IMPORT_ROLES_BY_DOMAIN.personnel);
    expect(GUIDE_MODULES["impor-alat"].links[0].roles).toEqual(IMPORT_ROLES_BY_DOMAIN.calibrations);
    expect(ROLE_GUIDES.admin.modules).not.toContain("impor-klien");
    expect(ROLE_GUIDES.admin.modules).not.toContain("impor-personil");
    expect(ROLE_GUIDES.qshe.modules).toContain("qc-review");
    expect(ROLE_GUIDES.qshe.modules).not.toContain("qc-response");
    expect(ROLE_GUIDES.inspector.modules).not.toContain("personil-data");
  });
});

describe("guide navigation preserves actual authorization", () => {
  const hrga: Scope[] = [{ branch_code: "DPS", role_code: "hrga" }];
  it("does not offer account administration links to a user reading the Super Admin guide", () => {
    for (const action of GUIDE_MODULES.akun.links) expect(canOpenGuideLink(action, hrga, "DPS")).toBe(false);
    expect(canOpenGuideLink(GUIDE_MODULES["impor-personil"].links[0], hrga, "DPS")).toBe(true);
    expect(canOpenGuideLink(GUIDE_MODULES["impor-alat"].links[0], hrga, "DPS")).toBe(false);
    expect(canOpenGuideLink(GUIDE_MODULES["impor-personil"].links[0], hrga, "OTHER")).toBe(false);
  });
  it("defaults to the account's roles in the active branch", () => {
    const scopes: Scope[] = [...hrga, { branch_code: "OTHER", role_code: "super_admin" }];
    expect(accountGuideRoles(scopes, "DPS")).toEqual(["hrga"]);
    expect(defaultGuideRole(accountGuideRoles(scopes, "DPS"))).toBe("hrga");
    expect(defaultGuideRole(accountGuideRoles(scopes, "OTHER"))).toBe("super_admin");
  });
  it("can explain simulation without granting real write permissions", () => {
    const scopes: Scope[] = [{ branch_code: "DPS", role_code: "tester" }];
    expect(defaultGuideRole(accountGuideRoles(scopes, "DPS", true), true)).toBe("tester");
    expect(canOpenGuideLink(GUIDE_MODULES["impor-klien"].links[0], scopes, "DPS")).toBe(false);
    expect(canOpenGuideLink(GUIDE_MODULES["qc-review"].links[0], scopes, "DPS")).toBe(false);
    expect(canOpenGuideLink(GUIDE_MODULES.baca.links[0], scopes, "DPS")).toBe(true);
    expect(defaultGuideRole(["tester", "account_manager", "department_head"])).toBe("account_manager");
    expect(defaultGuideRole(["super_admin", "tester"], true)).toBe("tester");
  });
  it("links only to internal app routes and preserves the selected branch", () => {
    const paths = new Set(["/dashboard", "/notifikasi", "/sertifikat-klien", "/kompetensi-personil", "/kalibrasi-alat", "/master-data", "/master-data/pegawai", "/pelanggan", "/pipeline-perpanjangan", "/kompetensi-personil/matriks", "/pengaturan/pengguna", "/pengaturan/roles", "/pengaturan/pengguna/bulk", "/audit", "/pengaturan/email", "/pengaturan/template-email", "/pengaturan", "/impor-data"]);
    for (const task of Object.values(GUIDE_MODULES)) for (const action of task.links) {
      expect(paths.has(action.href), action.href).toBe(true);
      const target = new URL(guideHref(action.href, "DPS"), "https://example.invalid");
      expect(target.origin).toBe("https://example.invalid");
      expect(target.searchParams.get("branch")).toBe("DPS");
      expect(action.roles.length).toBeGreaterThan(0);
    }
  });
  it("searches practical task instructions without adding tasks outside the chosen role", () => {
    expect(searchGuideModules("equipment_manager", "FAKTOR KOREKSI")).toContain("impor-alat");
    expect(searchGuideModules("hrga", "sertifikat terbaru")).toContain("perpanjangan-personil");
    expect(searchGuideModules("inspector", "impor")).not.toContain("impor-personil");
    expect(searchGuideModules("qshe", "tidakakanadaistilahini")).toEqual([]);
    expect(searchGuideModules("qshe", "")).toEqual(ROLE_GUIDES.qshe.modules);
  });
});
