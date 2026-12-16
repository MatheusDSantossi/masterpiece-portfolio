/**
 * Interface text: navigation, headings, buttons, labels and messages that are not portfolio content.
 * Content (profile, projects, résumé) lives in its own files.
 *
 * English is the reference: UiText is derived from it, so every other language must provide the same
 * keys with the same shapes, and a missing or extra key fails the type check.
 */

/** A heading set as plain text followed by an italic phrase: lead + <em>em</em>. */
export type Emphasis = { lead: string; em: string };

const en = {
  nav: {
    about: "About",
    work: "Work",
    projects: "Projects",
    resume: "Résumé",
    contact: "Get in touch",
  },
  footer: {
    motto: "Breaking walls",
  },
  /** Shared by the hub and the case studies. */
  backToPortfolio: "← Back to portfolio",
  home: {
    title: { lead: "Software, built ", em: "in public." } satisfies Emphasis,
    seeWork: "See the work",
    sayHello: "Say hello",
    now: (role: string, company: string) => `Now · ${role} at ${company}`,
    scrollHint: "Scroll and the day moves. Stop and it holds still.",
    about: { label: "About", title: { lead: "Curious first, ", em: "then useful." } satisfies Emphasis },
    work: { label: "Experience", title: { lead: "Where I've ", em: "worked." } satisfies Emphasis },
    projects: { label: "Selected projects", title: { lead: "Seven pieces, ", em: "one wall." } satisfies Emphasis },
    contact: { label: "Contact", title: { lead: "Let's build ", em: "something good." } satisfies Emphasis },
  },
  career: {
    current: "Now",
  },
  gallery: {
    label: "Project gallery. Drag, or use the arrow keys.",
    show: (title: string) => `Show ${title}`,
    previous: "Previous project",
    next: "Next project",
    caseStudy: "Case study",
    viewAll: "View all projects",
  },
  contactForm: {
    name: "Name",
    email: "Email",
    message: "Your message",
    /** Label of the hidden honeypot field; only bots see it. */
    honeypot: "Website",
    send: "Send message",
    sending: "Sending…",
    sent: "Thanks. Your message is on its way, and I'll reply soon.",
    invalid: "Check the form and try again.",
    unexpectedResponse: "Something went wrong.",
    unreachable: "Couldn't reach the server. Check your connection and try again.",
  },
  projectsHub: {
    metaTitle: "All projects",
    metaDescription: "Every project by Matheus D. Santos: AI tools, web apps, a desktop computer-vision app, a mobile app and a game.",
    label: "All projects",
    title: { lead: "Everything ", em: "on the wall." } satisfies Emphasis,
  },
  caseStudy: {
    metaTitle: (project: string) => `${project} case study`,
    position: (current: string, last: string) => `Case study · ${current} of ${last}`,
    browseAll: "Browse all projects",
    whatItIs: "What it is",
    problem: "Problem",
    solution: "Solution",
    stack: "Stack",
    results: "Results",
    keepLooking: "Keep looking",
    more: { lead: "More ", em: "from the wall." } satisfies Emphasis,
  },
  notFound: {
    label: "404",
    title: { lead: "Nothing hangs ", em: "here." } satisfies Emphasis,
    home: "Back to the portfolio",
    projects: "See all projects",
  },
};

export type UiText = typeof en;

export const ui: { en: UiText } = { en };
