import { describe, expect, it } from "vitest";
import { projects } from "@/content/projects";
import { alternatePath, LOCALES, localePath, matchRoute, pickLocale, type Route } from "./i18n";
import { RESUME_ROUTES } from "./resume";

const routes: Route[] = [
  { name: "home" },
  { name: "projects" },
  { name: "resume" },
  ...projects.map((project): Route => ({ name: "project", slug: project.slug })),
];

describe("localePath", () => {
  it("keeps English unprefixed and translates Portuguese section names", () => {
    expect(localePath("en", { name: "home" })).toBe("/");
    expect(localePath("pt", { name: "home" })).toBe("/pt");
    expect(localePath("en", { name: "projects" })).toBe("/projects");
    expect(localePath("pt", { name: "projects" })).toBe("/pt/projetos");
    expect(localePath("pt", { name: "project", slug: "plai" })).toBe("/pt/projetos/plai");
  });

  it("keeps the published résumé URLs", () => {
    expect(localePath("en", { name: "resume" })).toBe("/resume");
    expect(localePath("pt", { name: "resume" })).toBe("/pt/curriculo");
    for (const locale of LOCALES) expect(localePath(locale, { name: "resume" })).toBe(RESUME_ROUTES[locale].path);
  });
});

describe("matchRoute", () => {
  it("reads every route back in both languages", () => {
    for (const locale of LOCALES) {
      for (const route of routes) expect(matchRoute(localePath(locale, route))).toEqual({ locale, route });
    }
  });

  it("ignores a trailing slash", () => {
    expect(matchRoute("/pt/")).toEqual({ locale: "pt", route: { name: "home" } });
    expect(matchRoute("/projects/plai/")).toEqual({ locale: "en", route: { name: "project", slug: "plai" } });
  });

  it("returns undefined for paths outside the table", () => {
    for (const path of ["/api/contact", "/sitemap.xml", "/projects/plai/extra", "/pt/projects", "/pt/resume"]) {
      expect(matchRoute(path), path).toBeUndefined();
    }
  });
});

describe("alternatePath", () => {
  it("maps every page to its counterpart and back", () => {
    for (const route of routes) {
      const en = localePath("en", route);
      const pt = alternatePath(en, "pt");
      expect(pt).toBe(localePath("pt", route));
      expect(alternatePath(pt, "en")).toBe(en);
    }
  });

  it("returns the same path when the language already matches", () => {
    expect(alternatePath("/pt/curriculo", "pt")).toBe("/pt/curriculo");
  });

  it("falls back to the home page for unknown paths", () => {
    expect(alternatePath("/nope", "pt")).toBe("/pt");
    expect(alternatePath("/pt/nada", "en")).toBe("/");
  });
});

describe("pickLocale", () => {
  it("defaults to English without a header, as crawlers send", () => {
    expect(pickLocale(undefined, undefined)).toBe("en");
    expect(pickLocale(null, undefined)).toBe("en");
    expect(pickLocale("", undefined)).toBe("en");
  });

  it("picks Portuguese for any pt region", () => {
    expect(pickLocale("pt-BR,pt;q=0.9,en;q=0.8", undefined)).toBe("pt");
    expect(pickLocale("pt-PT", undefined)).toBe("pt");
    expect(pickLocale("PT", undefined)).toBe("pt");
  });

  it("follows quality values, not order", () => {
    expect(pickLocale("en;q=0.5, pt-BR;q=0.9", undefined)).toBe("pt");
    expect(pickLocale("pt;q=0.4, en-US", undefined)).toBe("en");
  });

  it("keeps the first entry when qualities tie", () => {
    expect(pickLocale("en-GB, pt-BR", undefined)).toBe("en");
  });

  it("skips unsupported languages and falls back to English", () => {
    expect(pickLocale("es-ES, fr;q=0.8", undefined)).toBe("en");
    expect(pickLocale("es-ES, pt;q=0.5", undefined)).toBe("pt");
    expect(pickLocale("*", undefined)).toBe("en");
  });

  it("treats q=0 and malformed qualities as not acceptable", () => {
    expect(pickLocale("pt;q=0, en;q=0.1", undefined)).toBe("en");
    expect(pickLocale("pt;q=abc", undefined)).toBe("en");
  });

  it("lets a valid cookie beat the header", () => {
    expect(pickLocale("pt-BR", "en")).toBe("en");
    expect(pickLocale("en-US", "pt")).toBe("pt");
  });

  it("ignores an invalid cookie", () => {
    expect(pickLocale("pt-BR", "fr")).toBe("pt");
    expect(pickLocale("en-US", "")).toBe("en");
  });
});
