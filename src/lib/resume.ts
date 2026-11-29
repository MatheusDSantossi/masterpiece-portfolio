import type { Locale } from "@/content/types";

/** Where each language's résumé lives on the site, and its PDF under /public. */
export const RESUME_ROUTES: Record<Locale, { path: string; pdf: string }> = {
  en: { path: "/resume", pdf: "/files/Matheus_D_Santos_Resume_EN.pdf" },
  pt: { path: "/pt/curriculo", pdf: "/files/Matheus_D_Santos_Curriculo_PT.pdf" },
};

const MONTHS: Record<Locale, readonly string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  pt: ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"],
};
const PRESENT: Record<Locale, string> = { en: "Present", pt: "Atual" };

/** "2025-07" to "Jul 2025". Written by hand because Intl gives "jul. de 2025" for pt-BR. */
export function formatMonth(yearMonth: string, locale: Locale): string {
  const [year, month] = yearMonth.split("-");
  const name = MONTHS[locale][Number(month) - 1];
  if (!year || !name) throw new Error(`Expected a "YYYY-MM" date, got "${yearMonth}"`);
  return `${name} ${year}`;
}

/** "Jul 2025 – Present"; an open end is the current role. */
export function formatPeriod(start: string, end: string | undefined, locale: Locale): string {
  return `${formatMonth(start, locale)} – ${end ? formatMonth(end, locale) : PRESENT[locale]}`;
}

export type TextRun = { text: string; strong: boolean };

/** Splits "a **b** c" into runs, so metrics can be bold without HTML in the content. */
export function splitEmphasis(text: string): TextRun[] {
  return text
    .split("**")
    .map((part, i) => ({ text: part, strong: i % 2 === 1 }))
    .filter((run) => run.text !== "");
}
