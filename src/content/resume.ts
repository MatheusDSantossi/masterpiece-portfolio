import type { Resume } from "./types";

/** Tech stacks are the same in both languages. */
const stacks = {
  hecate: ["Django REST Framework", "PostgreSQL", "React", "TypeScript", "Docker", "GitHub Actions", "Gemini API"],
  postureGuard: ["Python", "MediaPipe", "OpenCV", "NumPy", "GitHub Actions", "PyInstaller"],
  plai: ["Next.js", "Node.js", "Prisma", "PostgreSQL", "Docker", "Grok API"],
  supermarket: ["Java", "Spring Boot", "PostgreSQL", "Docker"],
};

/**
 * The résumé, in both languages. This is the single source for the /resume pages, the PDFs
 * (`pnpm resume:pdf`) and the home page's Work timeline and tools, so they can never disagree.
 * `**text**` marks a metric to set in bold.
 */
const en: Resume = {
  locale: "en",
  title: "Full-Stack Developer",
  focus: ["TypeScript", "React", "Node.js", "Python", "Java"],
  location: "Pernambuco, Brazil (UTC−3)",
  availability: "Open to remote, or relocation to the US, Canada, Europe, Singapore, China or New Zealand",
  summary:
    "Full-Stack Developer with 3+ years building business software. Currently works on a production React/TypeScript ERP and point-of-sale platform used by 250+ people, with 100+ screens shipped and a performance overhaul that cut build time by 60% and initial JavaScript payload by ~99%. On the backend, has built multi-tenant REST APIs with Django and PostgreSQL, Node.js/Prisma services and Python automation, shipped with Docker and GitHub Actions CI.",
  skills: [
    { label: "Backend", items: ["Node.js", "Express.js", "Django", "Django REST Framework", "FastAPI", "Flask", "Spring Boot", "Prisma", "REST API design"] },
    { label: "Programming", items: ["TypeScript", "JavaScript (ES6+)", "Python", "Java", "SQL"] },
    { label: "Frontend", items: ["React", "Next.js", "Vite", "Tailwind CSS", "Three.js", "HTML5", "CSS3"] },
    { label: "Databases", items: ["PostgreSQL", "SQL Server", "MySQL", "SQLite"] },
    { label: "Testing & DevOps", items: ["Vitest", "React Testing Library", "GitHub Actions", "Docker", "Docker Compose", "Git"] },
    { label: "Other", items: ["TOTVS ERP (ADVPL)", "SEFAZ tax integration", "Power BI", "Excel VBA", "Agile/Scrum"] },
  ],
  experience: [
    {
      company: "Grupo Atan",
      role: "Full-Stack Developer",
      start: "2025-07",
      context: "ERP platform, point-of-sale system and internal tools · React 18, TypeScript, Vite, PostgreSQL · 250+ users",
      summary:
        "A production ERP and point-of-sale platform with SEFAZ integration. I led a performance overhaul that cut build time by 60% and initial JavaScript by ~99%.",
      bullets: [
        "Shipped **100+ screens** across the company's ERP platform, its point-of-sale system (SEFAZ tax integration, 10+ points of sale) and internal tools.",
        "Led a performance overhaul of the 2,250-file ERP frontend, **cutting production build time by 60% (13 → 5 min)** and **initial JavaScript payload by ~99%**, which fixed a freeze on initial load.",
        "Fixed the root causes: a misconfigured Vite manualChunks rule (39 MB vendor chunk → 219 KB), a 34 MB runtime icon payload (moved to an on-demand esbuild pre-bundle), and 17 nested React Context providers (split into public and private groups, lazy-loading 11).",
        "Replaced route-based navigation with a component registry and generic routing layer, removing full-page reloads and UI glitches.",
        "Introduced unit and component testing (Vitest, React Testing Library) to a previously untested codebase (~15–20% coverage so far).",
        "Wrote Python automation scripts and PostgreSQL queries; took part in code reviews, sprint planning and architecture decisions (Scrum).",
      ],
    },
    {
      company: "Ceos Intelligence and Business Solutions",
      role: "IT Support & Development Analyst",
      start: "2023-10",
      end: "2025-06",
      context: "Promoted from IT Intern",
      summary:
        "Customized TOTVS ERP modules in ADVPL, automated database migrations and led user-acceptance testing for a 23-person rollout.",
      bullets: [
        "Customized TOTVS ERP modules (Protheus, RM, CRM) in ADVPL and optimized SQL queries, maintaining 99%+ uptime on critical services.",
        "Built automated backup/restore scripts for database migrations between environments, **cutting migration errors by 90%**.",
        "Implemented Finance, Purchasing, Accounting and Inventory modules (**+22% inventory accuracy**) and led user-acceptance testing for a 23-person rollout, **cutting recurring defects by 75%**.",
        "Built Excel VBA automations saving ~10 hours/month and the company website with CRM-integrated lead forms.",
      ],
    },
    {
      company: "Tambaú Alimentos",
      role: "Young Apprentice",
      start: "2022-02",
      end: "2023-03",
      summary:
        "Replaced paper failure logs on the production line with an Excel VBA form and built Power BI dashboards on the cleaned data.",
      bullets: [
        "Replaced a paper-based process for logging production-line machine failures with an Excel VBA data-entry form, removing the manual step of a secretary retyping every handwritten report into a spreadsheet.",
        "Standardized failure types, equipment and part names through predefined options, eliminating inconsistent entries (e.g., misspelled part names) so the data could be trusted for analysis.",
        "Built Power BI dashboards on top of the standardized data, giving the operations team a reliable view of recurring failures on the production line.",
        "Completed SENAI industrial training in process improvement (5S, Kanban) and workplace safety.",
      ],
    },
    {
      company: "Santos Supermarket",
      role: "Multifunctional Team Member",
      start: "2019-01",
      end: "2022-02",
      context: "Family business",
      summary:
        "Hardware, invoices, accounts and customers in the family business. This is where wanting to build systems started.",
      bullets: ["Maintained the store's hardware and handled invoices, accounts and customer service in the family business."],
    },
  ],
  projects: [
    {
      name: "Hecate",
      kind: "Multi-tenant AI Chatbot for Retail (undergraduate thesis)",
      stack: stacks.hecate,
      slug: "hecate-landing-page",
      bullets: [
        "Built a REST API with per-store data isolation, token and Google OAuth authentication, invite-based staff accounts and CSV/XLSX catalog import.",
        "Designed a hybrid retrieval pipeline: LLM query rewriting and spaCy extraction, PostgreSQL pg_trgm fuzzy matching and embedding-based reranking, with Gemini answering from the matched rows.",
        "Runs as a three-service Docker Compose stack (Django/gunicorn, React/nginx, PostgreSQL), with GitHub Actions CI on every pull request (lint, build, migration checks).",
      ],
    },
    {
      name: "PostureGuard",
      kind: "Real-time Posture Monitor (open source)",
      stack: stacks.postureGuard,
      slug: "posture-guard",
      bullets: [
        "Local-first desktop app that detects slouching from a webcam (~15 fps, 33 pose landmarks) against a calibrated personal baseline, with smoothing, an alert state machine and native OS notifications; no images leave the machine.",
        "Unit-tested geometry helpers and a tag-triggered GitHub Actions release that packages a Windows executable; listed on Product Hunt.",
      ],
    },
    {
      name: "Plai",
      kind: "AI Playlist Generator (in development, solo)",
      stack: stacks.plai,
      slug: "plai",
      bullets: [
        "SaaS that turns natural-language prompts into curated YouTube playlists, with a containerized Node.js/Prisma backend; landing page and waitlist live at plai.matheusdsantosr.com.",
      ],
    },
    {
      name: "Supermarket CRM & Management System",
      kind: "in development",
      stack: stacks.supermarket,
      bullets: [
        "Building a Spring Boot backend, containerized with Docker, to replace the management system currently used by a family-owned supermarket.",
      ],
    },
  ],
  education: [
    {
      degree: "B.S. in Information Systems",
      school: "Universidade Federal Rural de Pernambuco (UFRPE)",
      start: "2019-03",
      end: "2025-05",
    },
  ],
  languages: ["Portuguese (native)", "English (advanced)"],
};

const pt: Resume = {
  locale: "pt",
  title: "Desenvolvedor Full-Stack",
  focus: en.focus,
  location: "Pernambuco, Brasil",
  availability: "Remoto ou híbrido",
  summary:
    "Desenvolvedor Full-Stack com mais de 3 anos em software para negócios. Atuo em uma plataforma ERP e PDV em produção (React/TypeScript), usada por mais de 250 pessoas, com mais de 100 telas entregues e uma otimização de performance que reduziu o tempo de build em 60% e o JavaScript inicial em ~99%. No backend, desenvolvi APIs REST multi-tenant com Django e PostgreSQL, serviços em Node.js/Prisma e automações em Python, com Docker e CI no GitHub Actions.",
  skills: [
    { label: "Backend", items: ["Node.js", "Express.js", "Django", "Django REST Framework", "FastAPI", "Flask", "Spring Boot", "Prisma", "APIs REST"] },
    { label: "Programação", items: ["TypeScript", "JavaScript", "Python", "Java", "SQL"] },
    { label: "Frontend", items: ["React", "Next.js", "Vite", "Tailwind CSS", "Three.js"] },
    { label: "Bancos de dados", items: ["PostgreSQL", "SQL Server", "MySQL", "SQLite"] },
    { label: "Testes e DevOps", items: ["Vitest", "React Testing Library", "GitHub Actions", "Docker", "Docker Compose", "Git"] },
    { label: "Outros", items: ["TOTVS (ADVPL)", "integração SEFAZ", "Power BI", "Excel VBA", "Windows Server", "Scrum"] },
  ],
  experience: [
    {
      company: "Grupo Atan",
      role: "Desenvolvedor Full-Stack",
      start: "2025-07",
      context: "Plataforma ERP, sistema de PDV e ferramentas internas · React 18, TypeScript, Vite, PostgreSQL · 250+ usuários",
      summary:
        "Plataforma ERP e PDV em produção com integração SEFAZ. Liderei a otimização que reduziu o build em 60% e o JavaScript inicial em ~99%.",
      bullets: [
        "Entreguei **mais de 100 telas** na plataforma ERP da empresa, no sistema de PDV (integração SEFAZ, 10+ pontos de venda) e em ferramentas internas.",
        "Liderei a otimização de performance do frontend do ERP (2.250 arquivos), **reduzindo o tempo de build em 60% (13 → 5 min)** e o **JavaScript inicial em ~99%**, eliminando o travamento no carregamento.",
        "Corrigi as causas: regra incorreta de manualChunks no Vite (chunk de 39 MB → 219 KB), 34 MB de ícones em runtime (pré-bundle com esbuild sob demanda) e 17 Context Providers aninhados (divididos em públicos e privados, 11 com carregamento tardio).",
        "Substituí a navegação por rotas por um registro de componentes, eliminando recarregamentos e falhas visuais.",
        "Implantei testes unitários e de componentes (Vitest, React Testing Library) em uma base sem testes (~15–20% de cobertura até o momento).",
        "Scripts de automação em Python e consultas PostgreSQL; code reviews, planejamento de sprints e arquitetura (Scrum).",
      ],
    },
    {
      company: "Céos Inteligência e Soluções de Negócios",
      role: "Analista de Suporte e Desenvolvimento",
      start: "2023-10",
      end: "2025-06",
      context: "Promovido de Estagiário de TI",
      summary:
        "Customizei módulos TOTVS em ADVPL, automatizei migrações de bases e liderei a homologação de uma implantação com 23 pessoas.",
      bullets: [
        "Customizei módulos TOTVS (Protheus, RM, CRM) em ADVPL e otimizei consultas SQL, mantendo disponibilidade acima de 99% em serviços críticos.",
        "Criei scripts automatizados de backup/restore para migração de bases, **reduzindo erros de migração em 90%**.",
        "Implantei módulos de Financeiro, Compras, Contabilidade e Estoque (**+22% de acurácia de estoque**) e liderei a homologação (UAT) com 23 pessoas, **reduzindo defeitos recorrentes em 75%**.",
        "Automações em Excel VBA que economizaram ~10 horas/mês e site institucional com formulários de leads integrados ao CRM.",
      ],
    },
    {
      company: "Tambaú Alimentos",
      role: "Jovem Aprendiz",
      start: "2022-02",
      end: "2023-03",
      summary:
        "Troquei o registro em papel das falhas da linha de produção por um formulário em Excel VBA e criei dashboards em Power BI.",
      bullets: [
        "Substituí o registro em papel das falhas de máquinas da linha de produção por um formulário em Excel VBA, eliminando a etapa em que a secretaria redigitava cada relatório manuscrito na planilha.",
        'Padronizei tipos de falha, equipamentos e nomes de peças com opções predefinidas, eliminando registros inconsistentes (ex.: "Cinta" vs. "Sinta de segurança") e tornando os dados confiáveis para análise.',
        "Criei dashboards em Power BI sobre os dados padronizados, dando à equipe de operações uma visão confiável das falhas recorrentes na linha de produção.",
        "Concluí capacitação do SENAI em melhoria de processos (5S, Kanban) e segurança do trabalho.",
      ],
    },
    {
      company: "Supermercado Santos",
      role: "Membro de Equipe Multifuncional",
      start: "2019-01",
      end: "2022-02",
      context: "Negócio da família",
      summary:
        "Hardware, notas fiscais, contas e clientes no negócio da família. Foi aqui que começou a vontade de construir sistemas.",
      bullets: ["Cuidei do hardware da loja e de notas fiscais, contas e atendimento a clientes no negócio da família."],
    },
  ],
  projects: [
    {
      name: "Hecate",
      kind: "Chatbot com IA Multi-tenant para Varejo (TCC)",
      stack: stacks.hecate,
      slug: "hecate-landing-page",
      bullets: [
        "API REST com isolamento de dados por loja, autenticação por token e Google OAuth, convites para equipe e importação de catálogo via CSV/XLSX.",
        "Pipeline de busca híbrida: reescrita de consulta com LLM e extração com spaCy, busca aproximada com pg_trgm no PostgreSQL e reordenação por embeddings, com o Gemini respondendo a partir dos produtos encontrados.",
        "Stack com três serviços em Docker Compose (Django/gunicorn, React/nginx, PostgreSQL) e CI no GitHub Actions a cada pull request (lint, build, migrações).",
      ],
    },
    {
      name: "PostureGuard",
      kind: "Monitor de Postura em Tempo Real (open source)",
      stack: stacks.postureGuard,
      slug: "posture-guard",
      bullets: [
        "App desktop local que detecta má postura pela webcam (~15 fps, 33 pontos corporais) comparando com uma calibração pessoal, com suavização, máquina de estados de alertas e notificações nativas; nenhuma imagem sai da máquina.",
        "Testes unitários e release automatizado via GitHub Actions gerando executável para Windows; publicado no Product Hunt.",
      ],
    },
    {
      name: "Plai",
      kind: "Gerador de Playlists com IA (em desenvolvimento, solo)",
      stack: stacks.plai,
      slug: "plai",
      bullets: [
        "SaaS que transforma pedidos em linguagem natural em playlists do YouTube, com backend Node.js/Prisma em contêiner; landing page no ar (plai.matheusdsantosr.com).",
      ],
    },
    {
      name: "CRM e Sistema de Gestão para Supermercado",
      kind: "em desenvolvimento",
      stack: stacks.supermarket,
      bullets: [
        "Backend em Spring Boot, em contêiner Docker, para substituir o sistema de gestão usado atualmente por um supermercado familiar.",
      ],
    },
  ],
  education: [
    {
      degree: "Bacharelado em Sistemas de Informação",
      school: "Universidade Federal Rural de Pernambuco (UFRPE)",
      start: "2019-03",
      end: "2025-05",
    },
  ],
  languages: ["Português (nativo)", "Inglês (avançado)"],
};

export const resumes = { en, pt } as const;
