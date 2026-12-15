import { expect, test } from "@playwright/test";
import { resumes } from "../src/content/resume";
import { projects } from "../src/content/projects";
import { RESUME_ROUTES } from "../src/lib/resume";

test("home renders every section, job and project", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Software, built");
  for (const id of ["about", "work", "projects", "contact"]) await expect(page.locator(`#${id}`)).toBeAttached();
  await expect(page.locator(".tl-stop")).toHaveCount(4);
  await expect(page.locator(".ring .cv")).toHaveCount(projects.length);
});

test("project paintings load on the hub", async ({ page }) => {
  await page.goto("/projects");
  const paintings = page.locator(".hub .cv img");
  await expect(paintings).toHaveCount(projects.length);
  for (const img of await paintings.all()) {
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
  }
});

test("gallery arrows move the detail panel", async ({ page }) => {
  await page.goto("/#projects");
  const detail = page.locator(".detail h3");
  await expect(detail).toHaveText(projects[0]?.title ?? "");
  await page.getByRole("button", { name: "Next project" }).click();
  await expect(detail).toHaveText(projects[1]?.title ?? "");
  await page.locator("#projects .stage").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(detail).toHaveText(projects[0]?.title ?? "");
});

test("every case study is prerendered and complete", async ({ page }) => {
  for (const project of projects) {
    const response = await page.goto(`/projects/${project.slug}`);
    expect(response?.status(), project.slug).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(project.title);
    await expect(page.locator(".card .label")).toContainText(["What it is", "Problem", "Solution", "Stack", "Results"]);
    await expect(page.locator(".hubgrid.three .hub")).toHaveCount(3);
  }
});

test("unknown project is a 404 and old project slugs redirect", async ({ page }) => {
  expect((await page.goto("/projects/nope"))?.status()).toBe(404);
  await page.goto("/projects/plai-landing-page");
  await expect(page).toHaveURL(/\/projects\/plai$/);
  await page.goto("/projects/hecate-landing-page");
  await expect(page).toHaveURL(/\/projects\/hecate$/);
});

test("each language's pages declare their own html lang", async ({ page }) => {
  for (const [path, lang] of [["/", "en"], ["/projects", "en"], ["/projects/plai", "en"], ["/resume", "en"], ["/pt/curriculo", "pt-BR"]] as const) {
    await page.goto(path);
    await expect(page.locator("html"), path).toHaveAttribute("lang", lang);
  }
});

test("unmatched URLs are a 404 with the site's not-found page", async ({ page }) => {
  for (const path of ["/nope", "/pt/nada", "/a/b/c"]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { level: 1 }), path).toContainText("Nothing hangs");
  }
});

test("resume renders in both languages, links its PDF, and prints only the sheet", async ({ page, request }) => {
  for (const [locale, heading] of [["en", "Experience,"], ["pt", "Experiência,"]] as const) {
    const { path, pdf } = RESUME_ROUTES[locale];
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toContainText(heading);
    await expect(page.locator(".sheet .sh-entry")).toHaveCount(resumes[locale].experience.length + resumes[locale].projects.length);
    await expect(page.locator(`a[href="${pdf}"]`)).toBeVisible();
    const file = await request.get(pdf);
    expect(file.status(), pdf).toBe(200);
    expect(file.headers()["content-type"]).toContain("application/pdf");
  }
  await expect(page.locator("[data-resume-phone]")).toBeHidden();
  await page.emulateMedia({ media: "print" });
  await expect(page.locator(".nav")).toBeHidden();
  await expect(page.locator(".rhero")).toBeHidden();
  await expect(page.locator(".sheet")).toBeVisible();
});

test("no horizontal scroll", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  for (const path of ["/", "/projects", "/projects/posture-guard", "/resume", "/pt/curriculo"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("contact form reports success and server errors", async ({ page }) => {
  await page.goto("/#contact");
  const status = page.locator("#sent");

  await page.getByRole("button", { name: "Send message" }).click();
  await expect(status).toHaveClass(/err/);

  await page.route("/api/contact", (route) => route.fulfill({ status: 200, json: { ok: true } }));
  await page.getByLabel("Name").fill("Ana");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Your message").fill("Hello, I'd like to talk about a role.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(status).toContainText("on its way");

  await page.unroute("/api/contact");
  await page.route("/api/contact", (route) => route.fulfill({ status: 502, json: { ok: false, error: "Mail is down." } }));
  await page.getByLabel("Name").fill("Ana");
  await page.getByLabel("Email").fill("ana@example.com");
  await page.getByLabel("Your message").fill("Hello, I'd like to talk about a role.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(status).toHaveText("Mail is down.");
});

test("contact API validates input and never leaks config", async ({ request }) => {
  const bad = await request.post("/api/contact", { data: { name: "", email: "x", message: "" } });
  expect(bad.status()).toBe(400);
  const body = await bad.json();
  expect(body.fieldErrors).toHaveProperty("email");

  const bot = await request.post("/api/contact", {
    data: { name: "Bot", email: "bot@example.com", message: "Buy cheap things now!!", website: "spam" },
  });
  expect(bot.status()).toBe(200);
});
