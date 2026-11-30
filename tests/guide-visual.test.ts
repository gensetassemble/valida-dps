import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { GUIDE_MODULES, ROLE_GUIDES, type GuideModuleId } from "@/features/guide/content";
import { GUIDE_VISUALS, VISUAL_SPOTS, visualModule } from "@/features/guide/visual-model";
import { GuideVisual } from "@/features/guide/guide-visual";
import { ALL_ROLES } from "@/lib/auth/permissions";

describe("visual instructions", () => {
  it("covers each instruction with a valid scene and focus", () => {
    expect(Object.keys(GUIDE_VISUALS).sort()).toEqual(Object.keys(GUIDE_MODULES).sort());
    for (const topic of Object.keys(GUIDE_MODULES) as GuideModuleId[]) {
      expect(GUIDE_VISUALS[topic].length, topic).toBe(GUIDE_MODULES[topic].steps.length);
      for (const scene of GUIDE_VISUALS[topic]) {
        expect(VISUAL_SPOTS[scene.kind] as readonly string[]).toContain(scene.focus);
      }
    }
  });
  it.each(ALL_ROLES)("renders one visible numbered target per instruction for %s", role => {
    for (const topic of ROLE_GUIDES[role].modules) {
      GUIDE_VISUALS[topic].forEach((scene, index) => {
        const html = renderToStaticMarkup(createElement(GuideVisual, { scene, number: index + 1, module: visualModule(topic, role), topic }));
        expect(html.match(/data-guide-focus="true"/g)?.length, `${role}/${topic}/${index + 1}`).toBe(1);
        expect(html).toContain(`>${index + 1}</span>`);
        expect(html).toContain('role="img"');
        expect(html).toContain('inert=""');
        expect(html).toContain('aria-hidden="true"');
        expect(html).toContain("Data latihan");
        expect(html).not.toContain("<form");
        expect(html).not.toContain("<a ");
        expect(html).not.toMatch(/@sucofindo|tester@tester|Adli Alfian|Risma Puspadini/);
        const buttons = html.match(/<button[^>]*>/g) || [];
        for (const button of buttons) {
          expect(button).toContain('type="button"');
          expect(button).toContain('tabindex="-1"');
        }
        const inputs = html.match(/<input[^>]*>/g) || [];
        for (const input of inputs) {
          expect(input).toContain('readOnly=""');
          expect(input).toContain('tabindex="-1"');
        }
      });
    }
  });
  it("uses the relevant certificate module for each specialist", () => {
    expect(visualModule("baca", "hrga")).toBe("Kompetensi Personil");
    expect(visualModule("baca", "account_manager")).toBe("Sertifikat Klien");
    expect(visualModule("baca", "equipment_manager")).toBe("Kalibrasi Alat");
    expect(visualModule("impor-klien", "super_admin")).toBe("Sertifikat Klien");
    expect(visualModule("impor-alat", "super_admin")).toBe("Kalibrasi Alat");
  });
});
