export type ExternalLink = {
  label: string;
  href: string;
};

export type StackRow = {
  label: string;
  value: string;
};

export type CaseStudy = {
  problem: string;
  solution: string;
  stack: StackRow[];
  results: string[];
};

/** Four hex colors, darkest to lightest-accent. Used for the frame gradient and to tint the painting. */
export type Palette = readonly [string, string, string, string];

/** How the screenshot is framed and exposed for its painting. */
export type ArtDirection = {
  /** Point of the screenshot to center on, 0..1 from the top-left. */
  focus: readonly [number, number];
  /** 1 fills the portrait frame; higher crops in. */
  zoom: number;
  /** Above 1 lifts dark screenshots; below 1 dims bright ones. */
  exposure: number;
};

/** What a project link points at; its label comes from the language's link labels. */
export type LinkKind = "demo" | "source" | "landingSource" | "download";

/**
 * Everything about a project that is the same in every language. Tech tags and the stack table stay in
 * English on every page (docs/adr/0001-portuguese-site.md).
 */
export type ProjectShared = {
  tags: string[];
  links: { kind: LinkKind; href: string }[];
  palette: Palette;
  screenshot: string;
  art: ArtDirection;
  stack: StackRow[];
  /** ISO date of the last meaningful content change, for the sitemap. */
  updatedAt: string;
};

/** A project's words in one language. */
export type ProjectText = {
  title: string;
  /** One line, shown under the title on the hub and as the case study lede. */
  headline: string;
  description: string;
  problem: string;
  solution: string;
  results: string[];
};

/** The profile's words in one language. Name, email and website are the same everywhere. */
export type ProfileText = {
  role: string;
  tagline: string;
  lede: string;
  description: string;
  /** Rendered as before + <em>emphasis</em> + after. */
  aboutQuote: { before: string; emphasis: string; after: string };
  about: string[];
  university: string;
  capabilities: Capability[];
};

/** A project as pages use it: shared fields and one language's text, put together. */
export type Project = {
  slug: string;
  title: string;
  /** One line, shown under the title on the hub and as the case study lede. */
  headline: string;
  description: string;
  tags: string[];
  links: ExternalLink[];
  palette: Palette;
  /** Path under /public of the real screenshot the painting is made from. */
  screenshot: string;
  art: ArtDirection;
  caseStudy: CaseStudy;
  /** ISO date of the last meaningful content change, for the sitemap. */
  updatedAt: string;
};

export type Job = {
  company: string;
  role: string;
  /** Display label, e.g. "Jul 2025 to now". */
  period: string;
  /** "YYYY-MM". Drives the career path layout. */
  start: string;
  /** "YYYY-MM"; absent for the current job. */
  end?: string;
  current: boolean;
  summary: string;
};

export type Capability = {
  title: string;
  body: string;
};

export type ToolRow = {
  label: string;
  items: string[];
};

export type Social = {
  network: string;
  handle: string;
  href: string;
};

export type Locale = "en" | "pt";

export type ResumeSkillRow = {
  label: string;
  items: string[];
};

export type ResumeExperience = {
  company: string;
  role: string;
  /** "YYYY-MM". */
  start: string;
  /** "YYYY-MM"; absent for the current job. */
  end?: string;
  /** One line under the title: scope, stack, scale, or a promotion. */
  context?: string;
  /** One or two sentences for the home page's Work timeline. */
  summary: string;
  /** Résumé bullets; `**text**` is set in bold. */
  bullets: string[];
};

export type ResumeProject = {
  name: string;
  kind: string;
  stack: string[];
  /** Case study on this site, when there is one. */
  slug?: string;
  bullets: string[];
};

export type ResumeEducation = {
  degree: string;
  school: string;
  start: string;
  end: string;
};

export type Resume = {
  locale: Locale;
  title: string;
  focus: string[];
  location: string;
  availability: string;
  summary: string;
  skills: ResumeSkillRow[];
  experience: ResumeExperience[];
  projects: ResumeProject[];
  education: ResumeEducation[];
  languages: string[];
};
