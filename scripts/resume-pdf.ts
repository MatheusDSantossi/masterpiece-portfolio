// Renders the résumé pages to PDF through their print stylesheet, so the PDFs always match src/content/resume.ts.
//   pnpm resume:pdf          public PDFs, without a phone number, into public/files/ (commit these).
//   pnpm resume:pdf:private  adds RESUME_PHONE and writes to out/resume/ (gitignored), for applications.
// Run `pnpm build` first: this starts `next start` on RESUME_PDF_PORT (default 3300) and stops it when done.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { basename, join } from "node:path";
import { chromium } from "@playwright/test";
import { RESUME_ROUTES } from "../src/lib/resume.ts";

const root = process.cwd();
const isPrivate = process.argv.includes("--private");
const port = Number(process.env.RESUME_PDF_PORT ?? 3300);
const base = `http://localhost:${port}`;
const phone = process.env.RESUME_PHONE?.trim();

if (isPrivate && !phone) {
  throw new Error("RESUME_PHONE is not set. Add it to .env.local (see .env.example) to build the application PDF.");
}

const outDir = isPrivate ? join(root, "out", "resume") : join(root, "public", "files");
mkdirSync(outDir, { recursive: true });

// Run Next's CLI with this Node directly, so stopping the child stops the server (a pnpm wrapper would orphan it).
const server = spawn(process.execPath, [join(root, "node_modules", "next", "dist", "bin", "next"), "start", "-p", String(port)], {
  cwd: root,
  stdio: ["ignore", "ignore", "inherit"],
});

async function waitForServer() {
  for (let attempt = 0; attempt < 60; attempt++) {
    if (server.exitCode !== null) throw new Error(`next start exited with code ${server.exitCode}. Is port ${port} free, and did you run \`pnpm build\`?`);
    // A refused connection only means the server is still starting.
    const response = await fetch(`${base}${RESUME_ROUTES.en.path}`).catch(() => undefined);
    if (response?.ok) return;
    if (response?.status === 404) throw new Error(`${RESUME_ROUTES.en.path} returned 404 on ${base}. Run \`pnpm build\` so the build includes it.`);
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`next start did not answer on ${base} within 30 s`);
}

try {
  await waitForServer();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  for (const { path, pdf } of Object.values(RESUME_ROUTES)) {
    await page.goto(`${base}${path}`, { waitUntil: "networkidle" });
    await page.evaluate(() => document.fonts.ready);
    if (phone) {
      await page.evaluate((value) => {
        const slot = document.querySelector<HTMLElement>("[data-resume-phone]");
        const target = slot?.querySelector("[data-value]");
        if (!slot || !target) throw new Error("The résumé has no [data-resume-phone] slot");
        target.textContent = value;
        slot.hidden = false;
      }, phone);
    }
    const file = join(outDir, basename(pdf));
    await page.pdf({ path: file, preferCSSPageSize: true, printBackground: true });
    process.stdout.write(`wrote ${file}\n`);
  }
  await browser.close();
} finally {
  server.kill();
}
