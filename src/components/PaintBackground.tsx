"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import {
  blendLight,
  fadeBead,
  followScroll,
  frameEase,
  frameElapsed,
  horizonDrift,
  JUDGE_FRAMES,
  judgeStill,
  MAX_TRAVEL,
  renderScale,
  sceneLight,
  steadyInterval,
  travelFrames,
  type Light,
} from "@/lib/paint/day";
import { createPrograms, type Program } from "@/lib/paint/gl";
import { CELLS_FS, COLORS_FS, LANDSCAPE_FS, strokeGrid, type StrokeGrid } from "@/lib/paint/landscape-shader";

/**
 * The painted landscape behind every page. It is still at rest: scrolling moves it
 * through the day (each [data-scene] section names a time of day) and the cursor
 * moves the light and a glass bead. The render loop stops when nothing changes.
 * Which stroke covers each pixel is baked into a texture whenever the canvas changes size, and each
 * frame shades every stroke once into a small texture before painting the pixels (see landscape-shader.ts).
 */
const CALIBRATION_FRAMES = 3;
/** How long after load a still painting times a frame again, in ms, in case a busy page made calibration judge it slow. */
const RECHECK_MS = 3000;

export function PaintBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wakeRef = useRef<() => void>(() => {});
  const pathname = usePathname();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    // Until the shaders have compiled, the gradient behind the canvas stands in for the painting.
    let landscape: Program | null = null;
    let cells: Program | null = null;
    let colors: Program | null = null;
    let cellTexture: WebGLTexture | null = null;
    let cellBuffer: WebGLFramebuffer | null = null;
    let colorTexture: WebGLTexture | null = null;
    let colorBuffer: WebGLFramebuffer | null = null;
    let grid: StrokeGrid = strokeGrid(1);
    let cellsStale = true;
    let disposed = false;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dpr = 1;
    // Render scale, chosen once before the painting fades in. The painting is soft, so fewer pixels
    // barely show, while a dropped frame does. It never changes afterwards: the grain is drawn per
    // canvas pixel, so lowering it mid-scroll made the whole painting visibly jump to a coarser size.
    let quality = 1;
    // A renderer too slow to follow the cursor keeps the painting still: no bead, no cursor light, only the scroll.
    // Judged again from the intervals between frames, so it can change either way (see judgeStill).
    let still = false;
    // How much of the bead shows, 0 to 1: it fades when the painting goes still or follows again (see fadeBead).
    let bead = 1;
    const intervals: number[] = [];
    let lastFrame = 0;
    let recheckId = 0;
    let scenes: HTMLElement[] = [];
    // Scene centers in page coordinates. Measured when layout changes, not per frame: reading layout
    // every frame forced a synchronous reflow whenever another effect had just written to the DOM.
    let centers: number[] = [];
    let awake = false;
    let frameId = 0;
    // Targets (t*) and eased values: scroll, light parallax, bead position.
    let sy = scrollY;
    let tx = 0, ty = 0, px = 0, py = 0;
    let tbx = innerWidth * 0.76, tby = innerHeight * 0.36;
    let bx = tbx, by = tby;

    const measureScenes = () => {
      centers = scenes.map((el) => {
        const r = el.getBoundingClientRect();
        return r.top + scrollY + r.height / 2;
      });
    };
    const collectScenes = () => {
      scenes = Array.from(document.querySelectorAll<HTMLElement>("main [data-scene]"));
      measureScenes();
    };

    const currentLight = (): Light & { drift: number } => {
      const first = scenes[0];
      if (!first) return { ...sceneLight(0), drift: horizonDrift(0, 0) };
      const mid = sy + innerHeight * 0.5;
      let i = 0;
      while (i < centers.length - 2 && mid > (centers[i + 1] ?? Infinity)) i++;
      const a = scenes[i] ?? first;
      const b = scenes[i + 1] ?? a;
      const c0 = centers[i] ?? 0;
      const c1 = centers[i + 1] ?? c0;
      const k = centers.length > 1 && c1 !== c0 ? Math.min(1, Math.max(0, (mid - c0) / (c1 - c0))) : 0;
      const e = k * k * (3 - 2 * k);
      return { ...blendLight(sceneLight(Number(a.dataset.scene)), sceneLight(Number(b.dataset.scene)), e), drift: horizonDrift(i, e) };
    };

    /** Finds each pixel's stroke for the current canvas size, and sizes the stroke colors to the strokes it can show. */
    const bakeCells = () => {
      if (!cells || !landscape) return;
      const { gl } = cells;
      grid = strokeGrid(canvas.width / canvas.height);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, colorTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, grid.width, grid.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, colorBuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, colorTexture, 0);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, cellTexture);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, canvas.width, canvas.height, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      gl.bindFramebuffer(gl.FRAMEBUFFER, cellBuffer);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cellTexture, 0);
      cells.use();
      gl.uniform2f(cells.uniform("uRes"), canvas.width, canvas.height);
      cells.draw(canvas.width, canvas.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      landscape.use();
      cellsStale = false;
    };

    const render = () => {
      if (!landscape || !colors) return;
      if (cellsStale) bakeCells();
      const { gl } = landscape;
      const s = currentLight();

      // Every stroke's scene color, one texel each.
      gl.bindFramebuffer(gl.FRAMEBUFFER, colorBuffer);
      colors.use();
      const c = colors.uniform;
      gl.uniform4f(c("uGrid"), grid.fineX, grid.fineY, grid.broadX, grid.broadY);
      gl.uniform2f(c("uPar"), px, py * 0.6 + s.drift);
      gl.uniform2f(c("uSun"), s.sp[0], s.sp[1]);
      gl.uniform1f(c("uStars"), s.stars);
      gl.uniform3fv(c("cTop"), s.top);
      gl.uniform3fv(c("cLow"), s.low);
      gl.uniform3fv(c("cSun"), s.sun);
      gl.uniform3fv(c("cHill"), s.hill);
      gl.uniform3fv(c("cWater"), s.water);
      colors.draw(grid.width, grid.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);

      landscape.use();
      const u = landscape.uniform;
      gl.uniform2f(u("uRes"), canvas.width, canvas.height);
      gl.uniform4f(u("uGrid"), grid.fineX, grid.fineY, grid.broadX, grid.broadY);
      gl.uniform2f(u("uColorsRes"), grid.width, grid.height);
      gl.uniform2f(u("uMouse"), bx * dpr, (innerHeight - by) * dpr);
      const radius = innerWidth < 640 ? 0 : 0.105;
      gl.uniform1f(u("uBead"), bead < 1 ? 0 : radius);
      gl.uniform1f(u("uDim"), s.dim);
      landscape.draw(canvas.width, canvas.height);
      if (bead <= 0 || bead >= 1 || !radius) return;
      // A fading bead is blended over the painting without it. The canvas itself stays opaque.
      gl.enable(gl.BLEND);
      gl.blendColor(0, 0, 0, bead);
      gl.blendFuncSeparate(gl.CONSTANT_ALPHA, gl.ONE_MINUS_CONSTANT_ALPHA, gl.ONE, gl.ZERO);
      gl.uniform1f(u("uBead"), radius);
      landscape.draw(canvas.width, canvas.height);
      gl.disable(gl.BLEND);
    };

    /** Draws one frame and waits for the GPU to finish it (readPixels does), returning how long that took in ms. */
    const timeFrame = (gl: WebGLRenderingContext) => {
      const start = performance.now();
      render();
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      return performance.now() - start;
    };

    /** Times frames at full scale, lowers the render scale to fit FRAME_BUDGET, and keeps the painting still if even that is far off. */
    const calibrate = (gl: WebGLRenderingContext) => {
      // The first frame also absorbs driver warm-up and the stroke bake, so it is not timed. The page is still
      // loading while this runs, so one sample can be inflated by other work; the fastest of a few is the closest
      // to what a frame really costs.
      timeFrame(gl);
      let elapsed = Infinity;
      for (let i = 0; i < CALIBRATION_FRAMES; i++) elapsed = Math.min(elapsed, timeFrame(gl));
      ({ quality, still } = renderScale(elapsed));
      // The painting has not faded in yet, so the bead starts where it belongs.
      bead = still ? 0 : 1;
      if (quality < 1) sizeCanvas();
    };

    /** Times one frame once the page has settled, and lets a still painting follow the cursor if it fits after all. */
    const recheck = (gl: WebGLRenderingContext) => {
      if (disposed || !still) return;
      // The canvas is now at the render scale; a full-scale frame costs 1 / quality² as much.
      if (renderScale(timeFrame(gl) / (quality * quality)).still) return;
      still = false;
      intervals.length = 0;
      wake();
    };

    const frame = (now: number) => {
      // The first frame after a rest counts as one: the time before it was spent idle, not drawing.
      const interval = lastFrame ? now - lastFrame : 0;
      if (lastFrame) {
        intervals.push(interval);
        if (intervals.length > JUDGE_FRAMES) intervals.shift();
        still = judgeStill(still, intervals);
      }
      bead = fadeBead(bead, still, interval);
      // A slow renderer covers the distance of the 60 fps frames each frame took, so motion keeps the same real time.
      const steady = lastFrame ? steadyInterval(intervals, still) : 0;
      lastFrame = now;
      const ease = reduce ? 1 : frameEase(0.09, frameElapsed(steady));
      const d = [scrollY - sy, tx - px, ty - py, tbx - bx, tby - by] as const;
      // Reduced motion keeps the instant jump: one change, no sweep through the day.
      sy = followScroll(sy, scrollY, ease, reduce ? Infinity : innerHeight * MAX_TRAVEL * travelFrames(steady));
      // A still painting leaves the light and the bead where they are.
      if (!still) {
        px += d[1] * ease;
        py += d[2] * ease;
        bx += d[3] * ease;
        by += d[4] * ease;
      }
      render();
      const following = !still && (Math.abs(d[1]) + Math.abs(d[2]) > 0.002 || Math.abs(d[3]) + Math.abs(d[4]) > 0.4);
      const fading = bead !== (still ? 0 : 1);
      if (Math.abs(d[0]) > 0.4 || following || fading) frameId = requestAnimationFrame(frame);
      else {
        awake = false;
        lastFrame = 0;
      }
    };

    const wake = () => {
      if (awake) return;
      awake = true;
      frameId = requestAnimationFrame(frame);
    };
    wakeRef.current = () => {
      collectScenes();
      wake();
    };

    const sizeCanvas = () => {
      dpr = Math.min(devicePixelRatio || 1, 1.5) * (innerWidth > 1600 ? 0.8 : 1) * quality;
      const width = Math.round(innerWidth * dpr);
      const height = Math.round(innerHeight * dpr);
      // Resizing clears the canvas and forces a new bake, so skip it when nothing changed.
      if (width === canvas.width && height === canvas.height) return;
      canvas.width = width;
      canvas.height = height;
      cellsStale = true;
    };
    const resize = () => {
      sizeCanvas();
      measureScenes();
      render();
      wake();
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        tbx = e.clientX;
        tby = e.clientY;
        tx = (e.clientX / innerWidth) * 2 - 1;
        ty = 1 - (e.clientY / innerHeight) * 2;
      }
      // On a still painting the cursor changes nothing, and every frame it woke would be a slow one.
      if (!still) wake();
    };

    collectScenes();
    resize();
    createPrograms(canvas, [CELLS_FS, COLORS_FS, LANDSCAPE_FS]).then((ready) => {
      const [cellsReady, colorsReady, landscapeReady] = ready ?? [];
      if (disposed || !cellsReady || !colorsReady || !landscapeReady) return;
      const { gl } = landscapeReady;
      const exactTexture = () => {
        const texture = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, texture);
        // Codes and stroke colors must come back exactly, so no filtering between texels.
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return texture;
      };
      // Stroke colors live on texture unit 1 and cell codes on unit 0, which stays active.
      gl.activeTexture(gl.TEXTURE1);
      colorTexture = exactTexture();
      gl.activeTexture(gl.TEXTURE0);
      cellTexture = exactTexture();
      cellBuffer = gl.createFramebuffer();
      colorBuffer = gl.createFramebuffer();
      cells = cellsReady;
      colors = colorsReady;
      landscape = landscapeReady;
      landscape.use();
      gl.uniform1i(landscape.uniform("uCells"), 0);
      gl.uniform1i(landscape.uniform("uColors"), 1);
      calibrate(gl);
      render();
      canvas.classList.add("ready");
      wake();
      if (still) recheckId = window.setTimeout(() => recheck(gl), RECHECK_MS);
    });
    // Content above a scene can grow after load (fonts, images, the timeline), moving every center below it.
    const layoutObserver = new ResizeObserver(() => {
      measureScenes();
      wake();
    });
    layoutObserver.observe(document.body);
    addEventListener("resize", resize);
    addEventListener("scroll", wake, { passive: true });
    addEventListener("pointermove", onPointerMove);
    addEventListener("pointerdown", wake);
    addEventListener("keydown", wake);
    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(recheckId);
      layoutObserver.disconnect();
      removeEventListener("resize", resize);
      removeEventListener("scroll", wake);
      removeEventListener("pointermove", onPointerMove);
      removeEventListener("pointerdown", wake);
      removeEventListener("keydown", wake);
    };
  }, []);

  // A new route has new [data-scene] sections.
  useEffect(() => {
    wakeRef.current();
  }, [pathname]);

  return <canvas id="paint" ref={canvasRef} aria-hidden="true" />;
}
