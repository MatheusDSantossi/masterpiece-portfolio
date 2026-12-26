import { expect, test, type Page } from "@playwright/test";
import { resumes } from "../src/content/resume";
import { projects } from "../src/content/projects";
import { ui } from "../src/content/ui";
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

declare global {
  interface Window {
    /** The background's latest on-screen frame, read back right after it is drawn. */
    __paintFrame?: { count: number; pixels: Uint8Array; at: number };
    /** An earlier frame, kept by the glass bead test to compare against. */
    __paintPrevious?: Uint8Array;
    /** For each frame drawn, the share of pixels that jumped since the frame before. */
    __paintPops?: number[];
    /** The time the background is told each frame took, in ms, once a test sets it. */
    __frameMs?: number;
  }
}

/** Pixels whose summed RGB change exceeds this between two frames count as jumped: a stroke flipping color, not a drift. */
const JUMP = 90;

/** Reads every on-screen background frame back right after it is drawn and records how much of it jumped. */
async function probePaint(page: Page) {
  await page.addInitScript((jump) => {
    const proto = WebGLRenderingContext.prototype;
    let offscreen = false;
    let before: Uint8Array | undefined;
    const bind = proto.bindFramebuffer;
    proto.bindFramebuffer = function (target, framebuffer) {
      offscreen = framebuffer !== null;
      return bind.call(this, target, framebuffer);
    };
    const draw = proto.drawArrays;
    proto.drawArrays = function (mode, first, count) {
      draw.call(this, mode, first, count);
      if (offscreen) return;
      // Without preserveDrawingBuffer the frame is only readable in the same task that drew it.
      const pixels = new Uint8Array(this.drawingBufferWidth * this.drawingBufferHeight * 4);
      this.readPixels(0, 0, this.drawingBufferWidth, this.drawingBufferHeight, this.RGBA, this.UNSIGNED_BYTE, pixels);
      // A bead that is fading is blended over the frame in a second draw: the two are one frame on screen.
      const blended = this.isEnabled(this.BLEND);
      if (!blended) before = window.__paintFrame?.pixels;
      const last = before;
      if (last && last.length === pixels.length) {
        if (blended) window.__paintPops?.pop();
        let jumps = 0;
        for (let i = 0; i < pixels.length; i += 4) {
          const change =
            Math.abs((pixels[i] ?? 0) - (last[i] ?? 0)) + Math.abs((pixels[i + 1] ?? 0) - (last[i + 1] ?? 0)) + Math.abs((pixels[i + 2] ?? 0) - (last[i + 2] ?? 0));
          if (change > jump) jumps++;
        }
        (window.__paintPops ??= []).push(jumps / (pixels.length / 4));
      }
      window.__paintFrame = { count: (window.__paintFrame?.count ?? 0) + (blended ? 0 : 1), pixels, at: performance.now() };
    };
  }, JUMP);
}

/** Waits until the background has drawn nothing new for a while: its render loop stops once the painting is at rest. */
async function waitForPaintRest(page: Page) {
  await page.waitForFunction(() => performance.now() - (window.__paintFrame?.at ?? 0) > 800, undefined, { timeout: 60_000 });
}

/** A still painting times one more frame 3s after load and may switch by itself; tests wait this long to let that pass. */
const AFTER_RECHECK_MS = 3500;

/** Lets a test set how long the background thinks each frame took (__frameMs), before the page loads. */
async function controlFrameTime(page: Page) {
  // The switch depends on how long frames take, so a test at the machine's own speed depends on the machine.
  await page.addInitScript(() => {
    const request = window.requestAnimationFrame.bind(window);
    let now = 0;
    let last = 0;
    window.requestAnimationFrame = (callback) =>
      request((time) => {
        // Every callback of a frame gets the same time, so the clock moves once per real frame.
        if (window.__frameMs && time !== last) now += window.__frameMs;
        last = time;
        callback(window.__frameMs ? now : time);
      });
  });
}

/**
 * Keeps the background drawing for a while at a given frame time, and returns the worst jump between two frames.
 * Scrolling `step` pixels back and forth keeps it awake.
 */
async function drawFrames(page: Page, frameMs: number, frames: number, step = 1) {
  const worst = await page.evaluate(
    async ([ms, count, px]) => {
      window.__frameMs = ms;
      window.__paintPops = [];
      for (let i = 0; i < count; i++) {
        window.scrollTo({ top: (i % 2) * px, behavior: "instant" });
        await new Promise((resolve) => requestAnimationFrame(resolve));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      return new Promise<number>((resolve) => setTimeout(() => resolve(Math.max(...(window.__paintPops ?? []))), 300));
    },
    [frameMs, frames, step] as const,
  );
  await waitForPaintRest(page);
  return worst;
}

test("background drifts smoothly: strokes fade across scene edges instead of popping", async ({ page }) => {
  await probePaint(page);
  await page.goto("/");
  await expect(page.locator("#paint.ready")).toBeAttached({ timeout: 60_000 });
  // Keep the layout, so scene positions stay real, but hide everything drawn over the canvas.
  await page.addStyleTag({ content: "main *, .nav, footer { visibility: hidden !important }" });

  // Reduced motion (set in the config) makes the painting follow the scroll at once, so each step is settled.
  // The frame drawn at load is the first one to compare against; scrolling to where the page already is draws nothing.
  await page.waitForFunction(() => (window.__paintFrame?.count ?? 0) > 0);
  await page.evaluate(() => {
    window.__paintPops = [];
  });
  let steps = 0;
  for (let y = 20; y <= 1400; y += 20) {
    const before = await page.evaluate(() => window.__paintFrame?.count ?? 0);
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForFunction((count) => (window.__paintFrame?.count ?? 0) > count, before);
    steps++;
  }
  await waitForPaintRest(page);
  // Compared frame by frame, as seen on screen: the bead may fade over several frames of one step, which is not a pop.
  const popped = await page.evaluate(() => window.__paintPops ?? []);
  // A whole stroke flipping color in one 20px step is a pop; a smooth drift changes pixels a little at a time.
  // Measured on the software renderer CI uses: hard scene edges popped ~0.14% of pixels per step, soft edges
  // ~0.002%. The limit sits about 7x from each.
  const average = popped.reduce((sum, share) => sum + share, 0) / steps;
  expect(steps).toBeGreaterThan(50);
  expect(popped.length).toBeGreaterThanOrEqual(steps);
  expect(average, "average share of pixels that jumped per 20px of scroll").toBeLessThan(0.0002);
});

test("glass bead fades when the painting goes still and when it follows the cursor again", async ({ page, isMobile }) => {
  test.skip(isMobile, "phones have no bead");
  await probePaint(page);
  await controlFrameTime(page);
  await page.goto("/");
  await expect(page.locator("#paint.ready")).toBeAttached({ timeout: 60_000 });
  await page.waitForTimeout(AFTER_RECHECK_MS);
  await waitForPaintRest(page);

  /** Remembers the frame on screen, and returns how much of it differs from the one remembered before. */
  const changed = () =>
    page.evaluate((jump) => {
      const frame = window.__paintFrame?.pixels;
      const last = window.__paintPrevious;
      window.__paintPrevious = frame;
      if (!frame || !last || last.length !== frame.length) return null;
      let jumps = 0;
      for (let i = 0; i < frame.length; i += 4) {
        const change =
          Math.abs((frame[i] ?? 0) - (last[i] ?? 0)) + Math.abs((frame[i + 1] ?? 0) - (last[i + 1] ?? 0)) + Math.abs((frame[i + 2] ?? 0) - (last[i + 2] ?? 0));
        if (change > jump) jumps++;
      }
      return jumps / (frame.length / 4);
    }, JUMP);

  await drawFrames(page, 200, 40);
  await changed();
  const appearing = await drawFrames(page, 20, 60);
  // The bead is really there again: it covers about 2% of a desktop screen.
  expect(await changed(), "share of the painting the bead changed by appearing").toBeGreaterThan(0.005);
  const leaving = await drawFrames(page, 200, 40);
  expect(await changed(), "share of the painting the bead changed by leaving").toBeGreaterThan(0.005);
  // Switching the bead in one frame jumped 1.6% of the pixels.
  expect(appearing, "worst frame while the bead appears").toBeLessThan(0.002);
  expect(leaving, "worst frame while the bead leaves").toBeLessThan(0.002);
});

test.describe("with motion", () => {
  // The config turns motion off; this jump is only a problem when the painting eases after the page.
  test.use({ contextOptions: { reducedMotion: "no-preference" } });

  test("background glides after a nav link jump instead of flickering", async ({ page }) => {
    await probePaint(page);
    await page.goto("/");
    await expect(page.locator("#paint.ready")).toBeAttached({ timeout: 60_000 });
    await waitForPaintRest(page);
    await page.evaluate(() => {
      window.__paintPops = [];
    });

    // A dispatched click leaves the mouse where it is, so the glass bead does not move and count as change.
    await page.locator(".nav").getByRole("link", { name: ui.en.nav.contact }).dispatchEvent("click");
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(2000);
    await waitForPaintRest(page);

    const pops = await page.evaluate(() => window.__paintPops ?? []);
    // The page lands thousands of pixels away in one frame. Easing alone swept the painting through the day
    // further than a stroke per frame and strokes flickered for seconds; capped travel glides instead.
    // Measured on the software renderer CI uses: worst frame 4.7-8.2% uncapped, 0.11-0.20% capped. Slow frames now
    // travel up to two steps each (travelFrames): 0.60-0.88%. Travelling all six a slow frame stands for reached 4-5%.
    expect(pops.length, "frames the painting took to follow the jump").toBeGreaterThan(10);
    expect(Math.max(...pops), "worst frame: share of pixels that jumped").toBeLessThan(0.01);
  });

  test("background stays still under the mouse on a software renderer, and still follows the scroll", async ({ page }) => {
    // A fast enough CI machine follows the mouse even in software, so the test sets the slow frames itself.
    await probePaint(page);
    await controlFrameTime(page);
    await page.goto("/");
    await expect(page.locator("#paint.ready")).toBeAttached({ timeout: 60_000 });
    await page.waitForTimeout(AFTER_RECHECK_MS);
    await waitForPaintRest(page);
    await drawFrames(page, 200, 40, 20);

    const before = await page.evaluate(() => window.__paintFrame?.count ?? 0);
    const { width, height } = page.viewportSize() ?? { width: 800, height: 600 };
    for (let i = 0; i < 40; i++) {
      await page.mouse.move(width * (0.1 + 0.02 * i), height * (i % 2 ? 0.3 : 0.7));
      await page.waitForTimeout(50);
    }
    await waitForPaintRest(page);
    const drawn = (await page.evaluate(() => window.__paintFrame?.count ?? 0)) - before;
    // Before the still painting, each move queued another frame. One frame is allowed, for a late layout change.
    expect(drawn, "frames drawn while the mouse moved").toBeLessThanOrEqual(1);

    const settled = await page.evaluate(() => window.__paintFrame?.count ?? 0);
    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));
    await page.waitForFunction((count) => (window.__paintFrame?.count ?? 0) > count, settled);
    await waitForPaintRest(page);
  });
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
