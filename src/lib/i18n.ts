import type { Locale } from "@/content/types";
import { RESUME_ROUTES } from "@/lib/resume";

export const LOCALES: readonly Locale[] = ["en", "pt"];

export const DEFAULT_LOCALE: Locale = "en";

/** Stores the visitor's explicit choice from the language switcher; it beats Accept-Language. */
export const LOCALE_COOKIE = "lang";

/** Value for <html lang>, hreflang and JSON-LD inLanguage. */
export const HTML_LANG: Record<Locale, string> = { en: "en", pt: "pt-BR" };

/** Every page type on the site. Project slugs are shared by both languages. */
export type Route = { name: "home" } | { name: "projects" } | { name: "project"; slug: string } | { name: "resume" };

/**
 * Section paths per language. English has no prefix; Portuguese lives under /pt and translates section
 * names. The résumé paths come from RESUME_ROUTES, which the PDF script reads without the @ alias.
 */
const PATHS: Record<Locale, { home: string; projects: string; resume: string }> = {
  en: { home: "/", projects: "/projects", resume: RESUME_ROUTES.en.path },
  pt: { home: "/pt", projects: "/pt/projetos", resume: RESUME_ROUTES.pt.path },
};

const SLUG = /^[a-z0-9-]+$/;

export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

export function localePath(locale: Locale, route: Route): string {
  const paths = PATHS[locale];
  switch (route.name) {
    case "home":
      return paths.home;
    case "projects":
      return paths.projects;
    case "project":
      return `${paths.projects}/${route.slug}`;
    case "resume":
      return paths.resume;
  }
}

/** Reads a pathname (no query or hash) back into its language and route; undefined outside the table. */
export function matchRoute(pathname: string): { locale: Locale; route: Route } | undefined {
  const path = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  for (const locale of LOCALES) {
    const paths = PATHS[locale];
    if (path === paths.home) return { locale, route: { name: "home" } };
    if (path === paths.projects) return { locale, route: { name: "projects" } };
    if (path === paths.resume) return { locale, route: { name: "resume" } };
    const slug = path.startsWith(`${paths.projects}/`) ? path.slice(paths.projects.length + 1) : undefined;
    if (slug !== undefined && SLUG.test(slug)) return { locale, route: { name: "project", slug } };
  }
  return undefined;
}

/** The same page in another language, for the switcher and hreflang. Unknown paths fall back to that language's home. */
export function alternatePath(pathname: string, locale: Locale): string {
  return localePath(locale, matchRoute(pathname)?.route ?? { name: "home" });
}

/**
 * The language for a first visit to "/": a valid cookie (an explicit choice) wins, then the supported
 * Accept-Language entry with the highest quality, then English. Region subtags are ignored, so pt-PT counts as pt.
 */
export function pickLocale(acceptLanguage: string | null | undefined, cookie: string | undefined): Locale {
  if (isLocale(cookie)) return cookie;
  let best: { locale: Locale; quality: number } | undefined;
  for (const entry of (acceptLanguage ?? "").split(",")) {
    const [tag = "", ...params] = entry.split(";").map((part) => part.trim());
    const primary = tag.toLowerCase().split("-")[0];
    if (!isLocale(primary)) continue;
    const q = params.find((param) => param.startsWith("q="));
    const quality = q === undefined ? 1 : Number(q.slice(2));
    // q=0 means "not acceptable"; a malformed q (NaN) is skipped rather than guessed.
    if (!(quality > 0)) continue;
    if (!best || quality > best.quality) best = { locale: primary, quality };
  }
  return best?.locale ?? DEFAULT_LOCALE;
}
