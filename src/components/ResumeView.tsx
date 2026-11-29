import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { currentJob, profile, socials } from "@/content/profile";
import { resumes } from "@/content/resume";
import type { Locale } from "@/content/types";
import { formatPeriod, RESUME_ROUTES, splitEmphasis } from "@/lib/resume";
import { absoluteUrl } from "@/lib/site";
import "./ResumeSheet.css";

const TEXT = {
  en: {
    back: "← Back to portfolio",
    label: "Résumé",
    heading: ["Experience,", "on paper."],
    download: "Download PDF",
    other: "Em português",
    contact: "Get in touch",
    summary: "Summary",
    skills: "Technical skills",
    experience: "Experience",
    projects: "Projects",
    education: "Education",
    languages: "Languages",
    caseStudy: "Case study",
  },
  pt: {
    back: "← Voltar ao portfólio",
    label: "Currículo",
    heading: ["Experiência,", "no papel."],
    download: "Baixar PDF",
    other: "In English",
    contact: "Fale comigo",
    summary: "Resumo",
    skills: "Competências técnicas",
    experience: "Experiência",
    projects: "Projetos",
    education: "Formação",
    languages: "Idiomas",
    caseStudy: "Estudo de caso",
  },
} as const;

const HTML_LANG: Record<Locale, string> = { en: "en", pt: "pt-BR" };
const OTHER: Record<Locale, Locale> = { en: "pt", pt: "en" };

/** "https://www.linkedin.com/in/x" to "linkedin.com/in/x", the way résumés print links. */
const bareUrl = (href: string) => href.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

const contactLinks = ["LinkedIn", "GitHub"].flatMap((network) => socials.filter((social) => social.network === network));

function Rich({ text }: { text: string }) {
  return splitEmphasis(text).map((run, i) => (run.strong ? <strong key={i}>{run.text}</strong> : run.text));
}

const Sep = () => <span className="sep"> | </span>;

export function ResumeView({ locale }: { locale: Locale }) {
  const resume = resumes[locale];
  const t = TEXT[locale];
  const other = OTHER[locale];

  return (
    <div lang={HTML_LANG[locale]}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "ProfilePage",
          url: absoluteUrl(RESUME_ROUTES[locale].path),
          inLanguage: HTML_LANG[locale],
          mainEntity: {
            "@type": "Person",
            name: profile.name,
            jobTitle: resume.title,
            email: profile.email,
            alumniOf: profile.university,
            worksFor: currentJob ? { "@type": "Organization", name: currentJob.company } : undefined,
            sameAs: socials.map((social) => social.href),
          },
        }}
      />
      <div className="wrap phero rhero" data-scene="1">
        <Link className="back label" href="/">
          {t.back}
        </Link>
        <div className="head" style={{ marginTop: 22 }}>
          <span className="label shadow">{t.label}</span>
          <h1 className="shadow" style={{ fontSize: "clamp(44px,7.4vw,104px)" }}>
            {t.heading[0]} <em>{t.heading[1]}</em>
          </h1>
        </div>
        <div className="btns">
          <a className="btn pri" href={RESUME_ROUTES[locale].pdf} download>
            {t.download}
          </a>
          <Link className="btn sec" href={RESUME_ROUTES[other].path} hrefLang={HTML_LANG[other]}>
            {t.other}
          </Link>
          <Link className="btn sec" href="/#contact">
            {t.contact}
          </Link>
        </div>
      </div>

      <section className="rsec" data-scene="2">
        <div className="wrap">
          <article className="sheet glass">
            <header className="sh-head">
              <h2>{profile.name}</h2>
              <p className="sh-title">
                <b>{resume.title}</b>
                <Sep />
                {resume.focus.join(" · ")}
              </p>
              <p className="sh-contact">
                {resume.location} · {resume.availability}
                {/* Filled in only by `pnpm resume:pdf:private`, so the phone number never reaches the repo or the site. */}
                <span data-resume-phone hidden>
                  <Sep />
                  <span data-value />
                </span>
                <Sep />
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
              </p>
              <p className="sh-contact">
                {contactLinks.map((social) => (
                  <span key={social.network}>
                    <a href={social.href} rel="me noreferrer" target="_blank">
                      {bareUrl(social.href)}
                    </a>
                    <Sep />
                  </span>
                ))}
                <a href={profile.website}>{bareUrl(profile.website)}</a>
              </p>
            </header>

            <section className="sh-block">
              <h3>{t.summary}</h3>
              <p>{resume.summary}</p>
            </section>

            <section className="sh-block">
              <h3>{t.skills}</h3>
              <ul className="sh-skills">
                {resume.skills.map((row) => (
                  <li key={row.label}>
                    <b>{row.label}:</b> {row.items.join(", ")}
                  </li>
                ))}
              </ul>
            </section>

            <section className="sh-block">
              <h3>{t.experience}</h3>
              {resume.experience.map((job) => (
                <div key={job.company} className="sh-entry">
                  <div className="sh-row">
                    <b>
                      {job.role} — {job.company}
                    </b>
                    <span className="sh-when">{formatPeriod(job.start, job.end, locale)}</span>
                  </div>
                  {job.context && <p className="sh-context">{job.context}</p>}
                  <ul className="sh-bullets">
                    {job.bullets.map((bullet) => (
                      <li key={bullet}>
                        <Rich text={bullet} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>

            <section className="sh-block">
              <h3>{t.projects}</h3>
              {resume.projects.map((project) => (
                <div key={project.name} className="sh-entry">
                  <div className="sh-row">
                    <span>
                      <b>
                        {project.name} — {project.kind}
                      </b>
                      <Sep />
                      <i className="sh-stack">{project.stack.join(", ")}</i>
                    </span>
                    {project.slug && (
                      <Link className="sh-case" href={`/projects/${project.slug}`}>
                        {t.caseStudy} →
                      </Link>
                    )}
                  </div>
                  <ul className="sh-bullets">
                    {project.bullets.map((bullet) => (
                      <li key={bullet}>
                        <Rich text={bullet} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>

            <section className="sh-block">
              <h3>{t.education}</h3>
              {resume.education.map((entry) => (
                <div key={entry.degree} className="sh-row">
                  <b>
                    {entry.degree} — {entry.school}
                  </b>
                  <span className="sh-when">{formatPeriod(entry.start, entry.end, locale)}</span>
                </div>
              ))}
              <p>
                <b>{t.languages}:</b> {resume.languages.join(" · ")}
              </p>
            </section>
          </article>
        </div>
      </section>
    </div>
  );
}
