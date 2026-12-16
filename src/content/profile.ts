import { formatPeriod } from "@/lib/resume";
import { resumes } from "./resume";
import type { Capability, Job, ProfileText, Social, ToolRow } from "./types";

/** The same in every language. */
const shared = {
  name: "Matheus D. Santos",
  firstName: "Matheus",
  lastName: "D. Santos",
  email: "matheusdsantosr.si@gmail.com",
  /** The public domain, printed on the résumé. Content, not config: SITE_URL changes per environment. */
  website: "https://matheusdsantosr.com",
};

const text: { en: ProfileText } = {
  en: {
    role: "Full-stack developer",
    tagline: "Full-stack developer · Portfolio 2026",
    lede: "I'm Matheus. I build web apps, AI tools and SaaS products with React, TypeScript and Python, from the first sketch to the thing people use.",
    description:
      "Portfolio of Matheus D. Santos, a full-stack developer building web apps, AI tools and SaaS products with React, TypeScript and Python.",
    aboutQuote: {
      before: "I started by fixing the hardware in my family's supermarket. Now I ship ",
      emphasis: "React, TypeScript and Python",
      after: " in production, and I still like knowing how the whole thing works.",
    },
    about: [
      "I'm a full-stack developer who loves open source and learns best by building. That has meant AI chatbots, a computer-vision desktop tool, a mobile app, a game, and the product I'm building now, Plai.",
      "I have a B.S. in Information Systems from the Federal Rural University of Pernambuco (UFRPE). Right now I'm going deeper into AI and SaaS.",
    ],
    university: "Federal Rural University of Pernambuco (UFRPE)",
    capabilities: [
      { title: "Full-stack engineering", body: "React and Next.js interfaces on top of APIs I design myself." },
      { title: "AI and data", body: "Chatbots, computer vision and dashboards that turn data into decisions." },
      { title: "Backend architecture", body: "Python and Java services, integrations and automation." },
      { title: "Cross-platform apps", body: "Flutter and Firebase for mobile, with motion that feels native." },
    ],
  },
};

const { capabilities: englishCapabilities, ...englishProfile } = text.en;

export const profile = { ...shared, ...englishProfile };

export const capabilities: Capability[] = englishCapabilities;

/** The home page lists the same skills as the résumé. */
export const tools: ToolRow[] = resumes.en.skills;

/** The Work timeline is built from the résumé, so dates and titles match it. */
export const jobs: Job[] = resumes.en.experience.map((entry) => ({
  company: entry.company,
  role: entry.role,
  period: formatPeriod(entry.start, entry.end, "en"),
  start: entry.start,
  end: entry.end,
  current: entry.end === undefined,
  summary: entry.summary,
}));

export const socials: Social[] = [
  { network: "GitHub", handle: "MatheusDSantossi", href: "https://github.com/MatheusDSantossi" },
  { network: "LinkedIn", handle: "matheussantossi", href: "https://www.linkedin.com/in/matheussantossi" },
  { network: "X", handle: "MSantos79880", href: "https://x.com/MSantos79880" },
  { network: "Dribbble", handle: "matheusdsantosr", href: "https://dribbble.com/matheusdsantosr" },
  { network: "Reddit", handle: "u/matheusdsantosr", href: "https://www.reddit.com/user/matheusdsantosr" },
];

export const currentJob = jobs.find((job) => job.current);
