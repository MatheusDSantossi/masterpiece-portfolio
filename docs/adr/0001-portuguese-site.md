# ADR 0001: A Portuguese version of the whole site

Status: accepted, 2026-12-14. Issue #28.

Supersedes the "i18n" non-goal in `docs/design/0001-portfolio-v3.md`.

## Context

The owner applies to Brazilian companies as well as international roles. Until now only the résumé
was bilingual (`/resume` and `/pt/curriculo`), and `<html lang="en">` was hard-coded, so the
Portuguese résumé was declared English at the document level.

## Decision

- **No i18n library.** Content is already typed TypeScript. Each language gets its own typed
  dictionary, so a missing translation is a type error. The site needs no ICU plurals or
  message formatting; next-intl would be a new dependency mostly for routing helpers.
- **English at `/`, Portuguese under `/pt`, with translated section names**: `/pt/projetos`,
  `/pt/projetos/<slug>`, `/pt/curriculo`. Project slugs are shared. `/resume` and
  `/pt/curriculo` keep their published URLs.
- **One root layout per language** (`app/(en)` and `app/(pt)`), sharing `app/root.tsx`. Each
  page is a thin file that renders a shared view with a `locale` prop, as the résumé already does.
  This gives the right `<html lang>`, keeps every page static, and needs no middleware for routing.
- **One route table** in `src/lib/i18n.ts` (`localePath`, `matchRoute`, `alternatePath`). Internal
  links go through it.
- **Detection only on `/`**: a `lang` cookie (the switcher's explicit choice) wins, then
  `Accept-Language`, then English. A 307 redirect, never on deep links, never by IP.
- **Switcher**: an "EN / PT" text toggle next to Résumé in the nav.
- **Tech tags and stack labels** (Frontend, Backend, tool names) stay in English.
- **Translations** are drafted by Claude and reviewed by the owner. No machine-translation pipeline.

## Consequences

- Switching language crosses root layouts, so it is a full page load rather than a client transition.
- Without an app-level layout there is no top-level `not-found.tsx`; `app/(en)/[...missing]`
  catches unmatched URLs and renders the English 404. The Portuguese 404 comes with the Portuguese pages.
- Each new page needs a file in both groups.
