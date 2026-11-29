import type { Metadata } from "next";
import { ResumeView } from "@/components/ResumeView";
import { profile } from "@/content/profile";
import { RESUME_ROUTES } from "@/lib/resume";

export const metadata: Metadata = {
  title: "Résumé",
  description: `Résumé of ${profile.name}, full-stack developer: experience, skills, projects and education.`,
  alternates: { canonical: RESUME_ROUTES.en.path, languages: { en: RESUME_ROUTES.en.path, "pt-BR": RESUME_ROUTES.pt.path } },
};

export default function ResumePage() {
  return <ResumeView locale="en" />;
}
