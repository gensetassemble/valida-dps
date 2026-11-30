import { describe, expect, it, vi } from "vitest";

vi.mock("@/features/master-data/server", () => {
  throw new Error("Retired transfers must not load employee data or authentication.");
});

import * as upload from "@/app/api/employees/import/route";
import * as download from "@/app/api/employees/export/route";
import * as template from "@/app/api/employees/template/route";

describe("retired demographic transfers", () => {
  for (const [name, route] of Object.entries({ upload, download, template })) {
    it.each(["GET", "POST"] as const)(`${name} rejects %s without accessing employee data`, async method => {
      const response = route[method]();
      expect(response.status).toBe(410);
      expect(response.headers.get("Cache-Control")).toBe("private, no-store");
      expect(response.headers.get("Content-Disposition")).toBeNull();
      expect(await response.json()).toEqual({
        error: "Fitur impor dan ekspor demografi sudah dihapus. Perbarui data melalui Direktori Pegawai.",
      });
    });
  }
});
