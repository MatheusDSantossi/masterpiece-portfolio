import type { LinkKind, Project, ProjectShared, ProjectText } from "./types";

const GITHUB = "https://github.com/MatheusDSantossi";

/** Gallery order. Every slug needs shared fields and text in every language, or the type check fails. */
const SLUGS = ["plai", "hecate", "posture-guard", "social-media-app", "crabby-game", "portfolio-website", "learning-journey"] as const;

export type ProjectSlug = (typeof SLUGS)[number];

/** The same in every language: tags, links, art, the stack table and dates. */
const shared: Record<ProjectSlug, ProjectShared> = {
  plai: {
    tags: ["Next.js", "React", "AI", "Building in public"],
    links: [
      { kind: "demo", href: "https://plai.matheusdsantosr.com/" },
    ],
    palette: ["#231335", "#C22B4E", "#F08A5D", "#F9D57A"],
    screenshot: "/projects/plai.webp",
    art: { focus: [0.3, 0.45], zoom: 1, exposure: 2.2 },
    stack: [
      { label: "Interface", value: "React, Next.js, Tailwind CSS" },
      { label: "Backend", value: "Node, Express, Prisma, PostgreSQL" },
      { label: "AI", value: "Llama 3.1, YouTube Data API" },
    ],
    updatedAt: "2026-11-25",
  },
  hecate: {
    tags: ["Django REST", "PostgreSQL", "Gemini", "React"],
    links: [
      { kind: "source", href: `${GITHUB}/hecate-chatbot` },
      { kind: "landingSource", href: `${GITHUB}/hecate-landing-page` },
    ],
    palette: ["#071A12", "#0F4733", "#2E8A5F", "#E4F04C"],
    screenshot: "/projects/hecate.webp",
    art: { focus: [0.57, 0.45], zoom: 1, exposure: 1.4 },
    stack: [
      { label: "API", value: "Django 5, Django REST Framework, gunicorn" },
      { label: "Auth", value: "django-rest-knox tokens, Google sign-in, invites" },
      { label: "Search and AI", value: "PostgreSQL pg_trgm, spaCy, Gemini embeddings and generation" },
      { label: "Interface", value: "React, TypeScript, MUI charts, Tailwind CSS" },
      { label: "Infra", value: "Docker Compose (API, nginx, Postgres), GitHub Actions" },
    ],
    updatedAt: "2026-11-29",
  },
  "posture-guard": {
    tags: ["Python", "MediaPipe", "Data analysis"],
    links: [
      { kind: "source", href: `${GITHUB}/posture-guard` },
      { kind: "download", href: `${GITHUB}/posture-guard/releases/latest` },
    ],
    palette: ["#0F2A2A", "#1F6F68", "#7DC9A6", "#EDF2C4"],
    screenshot: "/projects/posture-guard.webp",
    art: { focus: [0.64, 0.42], zoom: 1.25, exposure: 1.7 },
    stack: [
      { label: "Vision", value: "MediaPipe PoseLandmarker, OpenCV" },
      { label: "App", value: "Python, system tray, native OS notifications" },
      { label: "Delivery", value: "GitHub Actions builds a one-file Windows release on every tag" },
    ],
    updatedAt: "2026-11-25",
  },
  "social-media-app": {
    tags: ["Flutter", "Firebase", "Animation"],
    links: [
      { kind: "source", href: `${GITHUB}/flutter-project/tree/flutter_project_mobile_v13/flutter_application_v2` },
    ],
    palette: ["#10243F", "#2F6FB0", "#74C0E8", "#F4E3C0"],
    screenshot: "/projects/social-media-app.webp",
    art: { focus: [0.27, 0.52], zoom: 1.55, exposure: 1 },
    stack: [
      { label: "Interface", value: "Flutter, Dart" },
      { label: "Backend", value: "Firebase" },
      { label: "Focus", value: "State management, animation" },
    ],
    updatedAt: "2026-11-25",
  },
  "crabby-game": {
    tags: ["Java", "Game design", "HMI"],
    links: [
      { kind: "source", href: `${GITHUB}/projeto-IHM/tree/IHM_project_block_game_vFinal/Documents/universidade_stuff/IHM_stuff/IHM-Project/Project_IHM_full_edition_v9` },
    ],
    palette: ["#3A1420", "#C5483A", "#F2A65A", "#FBE8B8"],
    screenshot: "/projects/crabby-game.webp",
    art: { focus: [0.6, 0.3], zoom: 1.35, exposure: 1 },
    stack: [
      { label: "Language", value: "Java" },
      { label: "Art", value: "Sprites and image editing" },
      { label: "Course", value: "Human-Machine Interface, UFRPE" },
    ],
    updatedAt: "2026-11-25",
  },
  "portfolio-website": {
    tags: ["Next.js", "Tailwind CSS", "Framer Motion"],
    links: [
      { kind: "source", href: `${GITHUB}/portfolio-website-p2/tree/web_portfolio_project_2_v1` },
    ],
    palette: ["#151528", "#5B2A86", "#B14AED", "#F0B8E8"],
    screenshot: "/projects/portfolio-website.webp",
    art: { focus: [0.7, 0.55], zoom: 1, exposure: 1.2 },
    stack: [
      { label: "Framework", value: "Next.js, React" },
      { label: "Styling", value: "Tailwind CSS" },
      { label: "Motion", value: "Framer Motion" },
    ],
    updatedAt: "2026-11-25",
  },
  "learning-journey": {
    tags: ["Python", "Java", "JavaScript", "Learning in public"],
    links: [
      { kind: "source", href: `${GITHUB}/learning-journey` },
    ],
    palette: ["#22301A", "#5E8C3A", "#C9C15A", "#F6EBC8"],
    screenshot: "/projects/learning-journey.webp",
    art: { focus: [0.42, 0.42], zoom: 1.6, exposure: 0.7 },
    stack: [
      { label: "Languages", value: "Python, Java, JavaScript" },
      { label: "Topics", value: "Design patterns, data structures, Spring Boot" },
    ],
    updatedAt: "2026-11-25",
  },
};

const linkLabels: { en: Record<LinkKind, string> } = {
  en: { demo: "Live demo", source: "Source code", landingSource: "Landing page source", download: "Download for Windows" },
};

const text: { en: Record<ProjectSlug, ProjectText> } = {
  en: {
    plai: {
      title: "Plai",
      headline: "An AI curation tool that turns a prompt into a learning path.",
      description:
        "An app that turns plain-text intent into tailored learning paths of videos, podcasts and articles. I designed and built the product and its public launch page.",
      problem:
        "Learning something new online means stitching videos, articles and podcasts together yourself, with no order and no way to tell when you are done.",
      solution:
        "You describe a goal in plain text. Plai works out the intent, builds a staged path, checks that every link still plays, and tracks your progress through to a shareable certificate.",
      results: [
        "Public launch page live",
        "Staged paths with progress tracking and certificates",
        "Free and paid plans",
      ],
    },
    hecate: {
      title: "Hecate",
      headline: "A multi-tenant AI chatbot that answers shoppers from a store's own catalog.",
      description:
        "My undergraduate thesis at UFRPE. Each store gets a public chat page where customers ask, in Portuguese, about products, prices, stock and aisles, plus an admin dashboard where staff manage the catalog the bot answers from.",
      problem:
        "Supermarket customers ask the same questions all day: do you have this, how much is it, which aisle. A general chatbot makes up answers, and each store's catalog, prices and stock are different and change constantly.",
      solution:
        "A Django REST API where every product, menu option and business detail belongs to one store. A question is rewritten by Gemini into a clean product query, Postgres pg_trgm finds fuzzy name matches, and Gemini embeddings rerank only those candidates. Gemini then answers from the matched rows. Staff sign in with email or Google, invite teammates, and import the catalog from CSV or XLSX.",
      results: [
        "Answers grounded in each store's own products, prices, stock and sections",
        "Staff endpoints scoped by store: another store's product returns 404",
        "Embeddings computed once per product, not per question",
        "CI on every pull request replays all migrations on an empty Postgres",
        "Next steps tracked in the repo: pgvector index and rate limiting on the public chat",
      ],
    },
    "posture-guard": {
      title: "Posture Guard",
      headline: "A privacy-focused desktop app that monitors posture locally.",
      description:
        "A computer-vision desktop utility that watches your posture. Everything runs on your own machine: video never leaves it, and session memory clears when you close the app.",
      problem:
        "Hours at a desk pull you into a slouch, and you notice only when your neck hurts. Most posture tools want an account, upload your webcam to a server, or judge you against an average body instead of yours.",
      solution:
        "A tray app that calibrates on you: three seconds of sitting straight averages 90 frames into a personal baseline. MediaPipe turns each frame into 33 body landmarks, seven checks compare them with that baseline over an 8-frame window, and a small state machine alerts only when bad posture lasts and the cooldown has passed. Frames are never written to disk.",
      results: [
        "Seven posture checks, each measured against your own baseline",
        "No frames stored and no network calls after setup",
        "Single-file Windows download, launched on Product Hunt",
      ],
    },
    "social-media-app": {
      title: "Social Media App",
      headline: "A lightweight cross-platform mobile app for real-time interaction.",
      description:
        "A mobile app for profiles and content sharing, built to explore cross-platform state management, backend integration and fluid interface animation.",
      problem:
        "The mobile development course at UFRPE asked for a working cross-platform app. I used it to learn the hard parts of mobile: state shared across screens, a real backend, and animation that does not stutter.",
      solution:
        "A Flutter app for profiles and content sharing, backed by Firebase, with responsive layouts and animated transitions. It grew in small iterations, each on its own branch.",
      results: [
        "Delivered as the graded project for the UFRPE mobile course",
        "One codebase for Android and iOS",
      ],
    },
    "crabby-game": {
      title: "Crabby Game",
      headline: "An educational Java puzzle game that teaches block-based logic.",
      description:
        "A university project for the Human-Machine Interface course. Players guide Mr. Piggy through puzzles and pick up block-based programming along the way.",
      problem:
        "Beginners usually meet programming as a wall of syntax. The Human-Machine Interface course asked for an interface that teaches something and holds up against usability principles.",
      solution:
        "A Java desktop puzzle game: players snap instruction blocks together to guide Mr. Piggy through each level, so sequencing is learned by playing rather than reading. It started from Kaarin Gaming's tutorial series and was extended for the course.",
      results: [
        "Delivered as the graded HMI course project",
        "Levels that teach sequencing without any syntax",
      ],
    },
    "portfolio-website": {
      title: "Portfolio, first edition",
      headline: "My earlier developer portfolio.",
      description:
        "The earlier version of this site, built to learn modern frontend tools: motion layouts, a structured styling system and component-driven architecture.",
      problem:
        "I needed a portfolio, and I wanted building it to teach me the modern React stack properly instead of filling in a template.",
      solution:
        "A Next.js site styled with Tailwind CSS and animated with Framer Motion, built from scratch out of small reusable components with motion-driven layouts.",
      results: [
        "Where I first practised component architecture in React",
        "One of the earlier portfolio builds that led to this site",
      ],
    },
    "learning-journey": {
      title: "Learning Journey",
      headline: "A central log of my technical growth and code experiments.",
      description:
        "A public log of what I am learning, across Python automation, Java and modern JavaScript frameworks. Unpolished on purpose.",
      problem:
        "Course and tutorial code ends up scattered across folders and machines. It is easy to forget what you learned, or to copy the answer instead of working it out.",
      solution:
        "One public repository organised by topic: Python design patterns with explanations, data structures and algorithms problems, interview-style challenges, and a multi-module Spring Boot project. For course exercises I write my own solution before checking the official one.",
      results: [
        "A public, dated record of progress",
        "Each project folder has its own README",
      ],
    },
  },
};

/** Puts a project's shared fields and one language's text together in the shape pages use. */
function compose(slug: ProjectSlug, words: Record<ProjectSlug, ProjectText>, labels: Record<LinkKind, string>): Project {
  const base = shared[slug];
  const { title, headline, description, problem, solution, results } = words[slug];
  return {
    slug,
    title,
    headline,
    description,
    tags: base.tags,
    links: base.links.map(({ kind, href }) => ({ label: labels[kind], href })),
    palette: base.palette,
    screenshot: base.screenshot,
    art: base.art,
    caseStudy: { problem, solution, stack: base.stack, results },
    updatedAt: base.updatedAt,
  };
}

export const projects: Project[] = SLUGS.map((slug) => compose(slug, text.en, linkLabels.en));

export function getProject(slug: string): Project | undefined {
  return projects.find((project) => project.slug === slug);
}

/** Three other projects, starting after the given one, wrapping around. */
export function relatedProjects(slug: string, count = 3): Project[] {
  const index = projects.findIndex((project) => project.slug === slug);
  return Array.from({ length: Math.min(count, projects.length - 1) }, (_, k) => projects[(index + k + 1) % projects.length]).filter(
    (project): project is Project => project !== undefined,
  );
}
