import type { Metadata } from "next";
import Link from "next/link";
import { Emphasized } from "@/components/Emphasized";
import { ProjectCard } from "@/components/ProjectCard";
import { projects } from "@/content/projects";
import { ui } from "@/content/ui";

const t = ui.en.projectsHub;

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
  alternates: { canonical: "/projects" },
};

export default function ProjectsHubPage() {
  return (
    <div className="wrap phero" data-scene="3">
      <Link className="back label" href="/#projects">
        {ui.en.backToPortfolio}
      </Link>
      <div className="head" style={{ marginTop: 22 }}>
        <span className="label shadow">{t.label}</span>
        <h1 className="shadow" style={{ fontSize: "clamp(44px,7.4vw,104px)" }}>
          <Emphasized text={t.title} />
        </h1>
      </div>
      <div className="hubgrid">
        {projects.map((project, i) => (
          <ProjectCard key={project.slug} project={project} index={i} />
        ))}
      </div>
    </div>
  );
}
