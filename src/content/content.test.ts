import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { paintingPath } from "@/lib/paint/art-layout";
import { jobs, socials, tools } from "./profile";
import { resumes } from "./resume";
import { getProject, projects, relatedProjects, type ProjectSlug } from "./projects";
import type { ProfileText, ProjectText } from "./types";

describe("content split into shared fields and per-language text", () => {
  const sample: ProjectText = { title: "Plai", headline: "h", description: "d", problem: "p", solution: "s", results: ["r"] };

  it("rejects a language that is missing a project", () => {
    // @ts-expect-error: six projects have no text, which must fail the type check.
    const partial: Record<ProjectSlug, ProjectText> = { plai: sample };
    expect(Object.keys(partial)).toHaveLength(1);
  });

  it("rejects project text for a slug that does not exist", () => {
    const extra: Partial<Record<ProjectSlug, ProjectText>> = {
      plai: sample,
      // @ts-expect-error: there is no "blog" project, which must fail the type check.
      blog: sample,
    };
    expect(extra).toHaveProperty("blog");
  });

  it("rejects profile text with a missing field", () => {
    // @ts-expect-error: capabilities is missing, which must fail the type check.
    const text: ProfileText = { role: "r", tagline: "t", lede: "l", description: "d", aboutQuote: { before: "", emphasis: "", after: "" }, about: [], university: "u" };
    expect(text).not.toHaveProperty("capabilities");
  });

  it("gives every project its words and every link a label", () => {
    for (const project of projects) {
      for (const field of [project.title, project.headline, project.description, project.caseStudy.problem, project.caseStudy.solution]) {
        expect(field.trim(), project.slug).not.toBe("");
      }
      for (const link of project.links) expect(link.label.trim(), `${project.slug} ${link.href}`).not.toBe("");
    }
  });
});

describe("projects", () => {
  it("has unique, url-safe slugs", () => {
    const slugs = projects.map((project) => project.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("gives every project a complete case study", () => {
    for (const { slug, caseStudy } of projects) {
      expect(caseStudy.problem, slug).not.toHaveLength(0);
      expect(caseStudy.solution, slug).not.toHaveLength(0);
      expect(caseStudy.stack.length, slug).toBeGreaterThan(0);
      expect(caseStudy.results.length, slug).toBeGreaterThan(0);
    }
  });

  it("points every screenshot at a file in public/", () => {
    for (const { screenshot } of projects) {
      expect(existsSync(join(process.cwd(), "public", screenshot)), screenshot).toBe(true);
    }
  });

  it("has a pre-rendered painting for every project (run `pnpm paint`)", () => {
    for (const { slug } of projects) {
      expect(existsSync(join(process.cwd(), "public", paintingPath(slug))), slug).toBe(true);
    }
  });

  it("uses https links and valid palettes", () => {
    for (const { links, palette } of projects) {
      expect(links.length).toBeGreaterThan(0);
      for (const link of links) expect(link.href).toMatch(/^https:\/\//);
      for (const color of palette) expect(color).toMatch(/^#[0-9A-F]{6}$/i);
    }
  });

  it("keeps art direction in range", () => {
    for (const { slug, art } of projects) {
      for (const v of art.focus) expect(v, slug).toBeGreaterThanOrEqual(0);
      for (const v of art.focus) expect(v, slug).toBeLessThanOrEqual(1);
      expect(art.zoom, slug).toBeGreaterThanOrEqual(1);
      expect(art.exposure, slug).toBeGreaterThan(0);
    }
  });

  it("returns three related projects that never include the current one", () => {
    const related = relatedProjects("plai");
    expect(related).toHaveLength(3);
    expect(related.map((project) => project.slug)).not.toContain("plai");
    expect(getProject("missing")).toBeUndefined();
  });
});

describe("profile", () => {
  it("has exactly one current job", () => {
    expect(jobs.filter((job) => job.current)).toHaveLength(1);
  });

  it("dates every job, and only the current one has no end", () => {
    for (const job of jobs) {
      expect(job.start).toMatch(/^\d{4}-\d{2}$/);
      expect(job.end === undefined).toBe(job.current);
      if (job.end) expect(job.end >= job.start).toBe(true);
    }
  });

  it("lists backend tools and the Reddit profile", () => {
    expect(tools.some((row) => row.label === "Backend")).toBe(true);
    expect(socials.some((social) => social.network === "Reddit")).toBe(true);
  });
});

describe("resume", () => {
  const [en, pt] = [resumes.en, resumes.pt];

  it("has the same shape in both languages", () => {
    expect(pt.skills).toHaveLength(en.skills.length);
    expect(pt.experience).toHaveLength(en.experience.length);
    expect(pt.projects).toHaveLength(en.projects.length);
    expect(pt.education).toHaveLength(en.education.length);
    en.experience.forEach((job, i) => {
      expect(pt.experience[i]?.start, job.company).toBe(job.start);
      expect(pt.experience[i]?.end, job.company).toBe(job.end);
      expect(pt.experience[i]?.bullets.length, job.company).toBeGreaterThan(0);
    });
    en.projects.forEach((project, i) => expect(pt.projects[i]?.slug, project.name).toBe(project.slug));
  });

  it("only links projects that have a case study", () => {
    for (const { name, slug } of en.projects) if (slug) expect(getProject(slug), name).toBeDefined();
  });

  it("closes every bold marker", () => {
    for (const resume of [en, pt])
      for (const text of [...resume.experience, ...resume.projects].flatMap((entry) => entry.bullets))
        expect(text.split("**").length % 2, text).toBe(1);
  });
});
