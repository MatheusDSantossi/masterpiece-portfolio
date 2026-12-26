import { hexToRgb, type Rgb } from "./gl";

export type Light = {
  top: Rgb;
  low: Rgb;
  sun: Rgb;
  hill: Rgb;
  water: Rgb;
  /** Sun position in shader space. */
  sp: [number, number];
  stars: number;
  dim: number;
};

const light = (top: string, low: string, sun: string, hill: string, water: string, sp: [number, number], stars: number, dim: number): Light => ({
  top: hexToRgb(top),
  low: hexToRgb(low),
  sun: hexToRgb(sun),
  hill: hexToRgb(hill),
  water: hexToRgb(water),
  sp,
  stars,
  dim,
});

/** One landscape over one day: dawn, noon, golden hour, dusk, night. A section's data-scene picks one. */
export const DAY: readonly Light[] = [
  light("#2B3F6B", "#F2A98A", "#FFD9A0", "#2A3350", "#27405F", [0.42, 0], 0, 0.84),
  light("#3E7FC6", "#D3E6EA", "#FFF6D8", "#3D6B52", "#2F6F8F", [0.16, 0.34], 0, 0.5),
  light("#565A9C", "#F6B35E", "#FFCF7A", "#5B3A3A", "#6A4A52", [-0.3, 0.1], 0, 0.58),
  light("#1F1D4A", "#C6628A", "#FF9A7A", "#251F3F", "#3A2A55", [-0.5, -0.03], 0.25, 0.66),
  light("#060B1A", "#1B3350", "#3A4A6A", "#0A1220", "#0E2238", [-0.62, -0.4], 1, 0.86),
];

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)];

export function blendLight(a: Light, b: Light, t: number): Light {
  return {
    top: mixRgb(a.top, b.top, t),
    low: mixRgb(a.low, b.low, t),
    sun: mixRgb(a.sun, b.sun, t),
    hill: mixRgb(a.hill, b.hill, t),
    water: mixRgb(a.water, b.water, t),
    sp: [mix(a.sp[0], b.sp[0], t), mix(a.sp[1], b.sp[1], t)],
    stars: mix(a.stars, b.stars, t),
    dim: mix(a.dim, b.dim, t),
  };
}

/**
 * The furthest the painting's scroll position moves in one frame, as a share of the viewport height.
 * Easing alone moved it 9% of the remaining distance per frame, so after a jump (a nav link lands up to
 * thousands of pixels away in one frame) the first frames swept the sun and horizon further than a
 * stroke and strokes popped for seconds. At 6% the glide stayed clean on an integrated GPU; 3% was no cleaner, only slower.
 */
export const MAX_TRAVEL = 0.06;

/** One frame at 60 fps, in ms: the frame every per-frame constant here was tuned at. */
export const FRAME_MS = 1000 / 60;
/** The longest frame easing accounts for, in ms. Beyond it (a background tab, a stall) motion resumes instead of leaping. */
const MAX_FRAME_MS = 100;

/**
 * The share of the remaining distance to cover in a frame that took `elapsed` ms, for an ease tuned per 60 fps frame.
 * Easing a fixed share per frame tied the speed to the frame rate: at 6 fps, as on a software renderer, the bead
 * needed ten times longer to reach the cursor and trailed it across the page.
 */
export function frameEase(ease: number, elapsed: number): number {
  return 1 - (1 - ease) ** (Math.min(Math.max(elapsed, 0), MAX_FRAME_MS) / FRAME_MS);
}

/**
 * How many 60 fps frames a frame `interval` ms after the last one stands for: at least one, at most MAX_FRAME_MS.
 * Rounded to whole frames, so vsync jitter at 60 Hz and every frame at 120 or 144 Hz count as one and move exactly
 * as they did per frame; only a slow frame catches up.
 */
export function framesIn(interval: number): number {
  return Math.min(Math.max(Math.round(interval / FRAME_MS), 1), Math.round(MAX_FRAME_MS / FRAME_MS));
}

/**
 * Frames, in a row, the renderer is judged over: whether to catch up (steadyInterval) and whether to stay still (judgeStill).
 * A nav link jump stalls even a fast renderer for 6 to 7 frames in a row (100-470ms each on an Intel UHD 620 at 60 fps).
 */
export const JUDGE_FRAMES = 12;

/**
 * The interval to catch up by, given the intervals between the latest frames in ms: the fastest of the last JUDGE_FRAMES,
 * or 0 until there are that many. Catching up on a fast renderer's stalls made the glide after a nav link jump take
 * longer steps than it did at 60 fps, so only a renderer slow on every frame catches up. A still painting has already
 * been judged slow, so it catches up by its latest frame from the start.
 */
export function steadyInterval(intervals: readonly number[], still = false): number {
  if (still) return intervals.at(-1) ?? 0;
  return intervals.length < JUDGE_FRAMES ? 0 : Math.min(...intervals.slice(-JUDGE_FRAMES));
}

/** The time a frame `interval` ms after the last one stands for, in ms, for frameEase. */
export function frameElapsed(interval: number): number {
  return framesIn(interval) * FRAME_MS;
}

/** The most MAX_TRAVEL steps one slow frame may take. */
const MAX_TRAVEL_FRAMES = 2;

/**
 * How many MAX_TRAVEL steps the painting's scroll may take in a frame `interval` ms after the last one.
 * Travelling all the 60 fps frames a slow frame stands for flipped up to 5% of the strokes at once on a software
 * renderer; twice the step keeps a glide within the 1% the nav link test allows.
 */
export function travelFrames(interval: number): number {
  return Math.min(framesIn(interval), MAX_TRAVEL_FRAMES);
}

/**
 * GPU time one full-scale frame of the painting may take before the render scale is lowered, in ms.
 * Calibration times the canvas alone, but the glass panels blur it again every frame it changes
 * (about 5ms on an Intel UHD 620 at 1680x900), so the painting gets about half of the 16.7ms frame.
 */
export const FRAME_BUDGET = 8;
/** The lowest render scale. The painting is soft, so fewer pixels barely show; below this the grain does. */
export const MIN_QUALITY = 0.6;
/** How far over budget a frame at MIN_QUALITY may run before the painting stops following the cursor. */
const STILL_OVER = 2;

/**
 * The render scale for a full-scale frame that took `elapsed` ms, and whether the painting should stay still.
 * Cost grows with the pixel count, the square of the scale. A renderer that cannot come near the budget even at
 * MIN_QUALITY (WebGL in software, when the browser has no GPU) drew a few frames a second and queued another one
 * on every mouse move; still, it draws only when scrolling changes the light.
 */
export function renderScale(elapsed: number): { quality: number; still: boolean } {
  const fit = Math.sqrt(FRAME_BUDGET / Math.max(elapsed, 0.001));
  if (fit * fit * STILL_OVER < MIN_QUALITY * MIN_QUALITY) return { quality: MIN_QUALITY, still: true };
  return { quality: Math.min(1, Math.max(MIN_QUALITY, fit)), still: false };
}

/** Frames slower than this, in ms, are too slow to follow the cursor: easing stops catching up past MAX_FRAME_MS. */
const SLOW_FRAME_MS = MAX_FRAME_MS;
/** Frames faster than this, in ms (20 fps), are fast enough to follow it again. */
const FAST_FRAME_MS = 50;

/**
 * Whether the painting should stay still, given whether it is now and the intervals between its latest frames, in ms.
 * Calibration judges from a few frames at load, when other work can make a fast renderer look slow, so the verdict
 * keeps being checked against real frames: it goes still only when every one of the last JUDGE_FRAMES was slow, and
 * back only when every one was fast. Between the two it holds, so a renderer near the line does not flip back and forth.
 */
export function judgeStill(still: boolean, intervals: readonly number[]): boolean {
  if (intervals.length < JUDGE_FRAMES) return still;
  const recent = intervals.slice(-JUDGE_FRAMES);
  if (still) return !recent.every((interval) => interval < FAST_FRAME_MS);
  return recent.every((interval) => interval > SLOW_FRAME_MS);
}

/** How long the glass bead takes to fade in or out when the painting stops or starts following the cursor, in ms. */
export const BEAD_FADE_MS = 300;

/**
 * How much of the bead shows (0 to 1) after a frame `interval` ms after the last one. Switching it in one frame
 * popped 1.6% of the painting. A long frame counts as MAX_FRAME_MS at most, so a stall cannot skip the fade.
 */
export function fadeBead(shown: number, still: boolean, interval: number): number {
  const step = Math.min(Math.max(interval, 0), MAX_FRAME_MS) / BEAD_FADE_MS;
  return still ? Math.max(0, shown - step) : Math.min(1, shown + step);
}

/** One frame of the painting following the page scroll: eased, then capped at maxStep (Infinity for no cap). */
export function followScroll(current: number, target: number, ease: number, maxStep: number): number {
  const step = (target - current) * ease;
  return current + Math.max(-maxStep, Math.min(maxStep, step));
}

/** How far the horizon and bank drift between two scene centers, either side of rest. */
const DRIFT = 0.7;

/**
 * Vertical parallax for scroll progress `eased` (0..1, already eased) through `segment`, the pair of
 * scenes the viewport is between. v2 used (eased - 0.5) * 1.4 in every segment, which jumps from +0.7
 * to -0.7 when the viewport passes a scene center: the bank snapped about 90px in one frame. Alternating
 * the direction each segment keeps v2's range and speed but makes each segment start where the last ended.
 */
export function horizonDrift(segment: number, eased: number): number {
  const rising = segment % 2 === 0;
  return (rising ? eased - 0.5 : 0.5 - eased) * 2 * DRIFT;
}

export function sceneLight(index: number): Light {
  return DAY[Math.min(Math.max(index, 0), DAY.length - 1)] ?? light("#2B3F6B", "#F2A98A", "#FFD9A0", "#2A3350", "#27405F", [0.42, 0], 0, 0.84);
}
