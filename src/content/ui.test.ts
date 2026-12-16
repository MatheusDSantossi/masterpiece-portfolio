import { describe, expect, it } from "vitest";
import { ui, type UiText } from "./ui";

/** Every string in the dictionary with its dotted key; functions are called with sample arguments. */
function leaves(value: unknown, path = ""): [string, string][] {
  if (typeof value === "string") return [[path, value]];
  if (typeof value === "function") return [[path, String(value("A", "B"))]];
  if (typeof value === "object" && value !== null) {
    return Object.entries(value).flatMap(([key, child]) => leaves(child, path ? `${path}.${key}` : key));
  }
  return [];
}

function emphases(value: unknown, path = ""): [string, { lead: unknown; em: unknown }][] {
  if (typeof value !== "object" || value === null) return [];
  if ("lead" in value && "em" in value) return [[path, { lead: value.lead, em: value.em }]];
  return Object.entries(value).flatMap(([key, child]) => emphases(child, path ? `${path}.${key}` : key));
}

describe("ui dictionary", () => {
  it("has no empty or padded strings", () => {
    for (const [key, text] of leaves(ui.en)) {
      // An emphasis lead runs straight into its italic phrase, so it keeps one trailing space.
      const trimmed = key.endsWith(".lead") ? text.slice(0, -1) : text;
      expect(text.trim(), key).not.toBe("");
      expect(trimmed, key).toBe(trimmed.trim());
    }
  });

  it("separates every emphasized heading from its italic phrase with one space", () => {
    for (const [key, { lead, em }] of emphases(ui.en)) {
      expect(lead, key).toMatch(/\S $/);
      expect(em, key).toMatch(/^\S/);
    }
  });

  it("builds the interpolated strings", () => {
    expect(ui.en.home.now("Full-Stack Developer", "Grupo Atan")).toBe("Now · Full-Stack Developer at Grupo Atan");
    expect(ui.en.gallery.show("Plai")).toBe("Show Plai");
    expect(ui.en.caseStudy.metaTitle("Hecate")).toBe("Hecate case study");
    expect(ui.en.caseStudy.position("02", "07")).toBe("Case study · 02 of 07");
  });
});

describe("UiText", () => {
  it("rejects a translation with a missing key", () => {
    // @ts-expect-error: `contact` is missing, which must fail the type check.
    const nav: UiText["nav"] = { about: "Sobre", work: "Trabalho", projects: "Projetos", resume: "Currículo" };
    expect(Object.keys(nav)).not.toContain("contact");
  });

  it("rejects a translation with an extra key", () => {
    // @ts-expect-error: `blog` is not in the English dictionary, which must fail the type check.
    const footer: UiText["footer"] = { motto: "Quebrando paredes", blog: "Blog" };
    expect(footer).toHaveProperty("blog");
  });
});
