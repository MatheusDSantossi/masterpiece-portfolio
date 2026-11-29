import type { Metadata } from "next";
import { ResumeView } from "@/components/ResumeView";
import { profile } from "@/content/profile";
import { RESUME_ROUTES } from "@/lib/resume";

export const metadata: Metadata = {
  title: "Currículo",
  description: `Currículo de ${profile.name}, desenvolvedor full-stack: experiência, competências, projetos e formação.`,
  alternates: { canonical: RESUME_ROUTES.pt.path, languages: { en: RESUME_ROUTES.en.path, "pt-BR": RESUME_ROUTES.pt.path } },
};

export default function CurriculoPage() {
  return <ResumeView locale="pt" />;
}
