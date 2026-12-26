import { describe, expect, it } from "vitest";
import {
  BEAD_FADE_MS,
  fadeBead,
  FRAME_MS,
  JUDGE_FRAMES,
  MIN_QUALITY,
  followScroll,
  frameEase,
  frameElapsed,
  framesIn,
  horizonDrift,
  judgeStill,
  renderScale,
  steadyInterval,
  travelFrames,
} from "./day";

describe("framesIn", () => {
  it("counts one frame at 60 fps, through vsync jitter", () => {
    expect(framesIn(FRAME_MS)).toBe(1);
    expect(framesIn(16.2)).toBe(1);
    expect(framesIn(17.3)).toBe(1);
  });

  it("counts one frame at 120 and 144 Hz, so faster screens move exactly as before", () => {
    expect(framesIn(1000 / 120)).toBe(1);
    expect(framesIn(1000 / 144)).toBe(1);
  });

  it("counts the 60 fps frames a slow frame stands for", () => {
    expect(framesIn(FRAME_MS * 2)).toBe(2);
    expect(framesIn(50)).toBe(3);
  });

  it("stops at 100ms, so motion resumes after a stall instead of leaping", () => {
    expect(framesIn(300)).toBe(6);
    expect(framesIn(5000)).toBe(6);
  });
});

describe("frameElapsed", () => {
  it("is the time of the 60 fps frames a frame stands for", () => {
    expect(frameElapsed(1000 / 144)).toBeCloseTo(FRAME_MS);
    expect(frameElapsed(17.3)).toBeCloseTo(FRAME_MS);
    expect(frameElapsed(300)).toBeCloseTo(FRAME_MS * 6);
  });

  it("keeps the per-frame ease at 60 fps and above", () => {
    expect(frameEase(0.09, frameElapsed(1000 / 144))).toBeCloseTo(0.09);
    expect(frameEase(0.09, frameElapsed(17.3))).toBeCloseTo(0.09);
  });
});

describe("steadyInterval", () => {
  const frames = (ms: number, count = JUDGE_FRAMES) => Array.from({ length: count }, () => ms);

  it("ignores a lone stall, so a fast renderer moves exactly as it did per frame", () => {
    expect(framesIn(steadyInterval([...frames(FRAME_MS), 80]))).toBe(1);
  });

  it("ignores the run of stalls a nav link jump causes on a fast renderer", () => {
    // Measured on an Intel UHD 620 at 60 fps: the first frames after the jump, then steady.
    const jump = [16, 124, 10, 19, 18, 249, 108, 151, 117, 268, 72, 371, 16, 21];
    for (let i = 1; i <= jump.length; i++) {
      expect(framesIn(steadyInterval([...frames(FRAME_MS), ...jump.slice(0, i)])), `after ${i} frames`).toBe(1);
    }
  });

  it("follows a renderer that is slow on every frame", () => {
    expect(steadyInterval([FRAME_MS, ...frames(300)])).toBe(300);
    expect(framesIn(steadyInterval(frames(300)))).toBe(6);
  });

  it("does not catch up until it has seen enough frames", () => {
    expect(framesIn(steadyInterval(frames(300, JUDGE_FRAMES - 1)))).toBe(1);
    expect(framesIn(steadyInterval([]))).toBe(1);
  });

  it("catches up on every frame of a still painting, already judged slow", () => {
    expect(steadyInterval([300], true)).toBe(300);
    expect(steadyInterval([...frames(300), FRAME_MS], true)).toBeCloseTo(FRAME_MS);
    expect(framesIn(steadyInterval([], true))).toBe(1);
  });
});

describe("travelFrames", () => {
  it("keeps one frame of travel at 60 fps and above", () => {
    expect(travelFrames(FRAME_MS)).toBe(1);
    expect(travelFrames(1000 / 144)).toBe(1);
  });

  it("lets a slow frame travel at most twice as far, so strokes do not flip in large batches", () => {
    expect(travelFrames(FRAME_MS * 2)).toBe(2);
    expect(travelFrames(300)).toBe(2);
  });
});

describe("judgeStill", () => {
  const frames = (ms: number, count = JUDGE_FRAMES) => Array.from({ length: count }, () => ms);

  it("keeps the current verdict until it has seen enough frames", () => {
    expect(judgeStill(false, frames(400, JUDGE_FRAMES - 1))).toBe(false);
    expect(judgeStill(true, frames(5, JUDGE_FRAMES - 1))).toBe(true);
  });

  it("goes still when every recent frame is slow, as on a software renderer", () => {
    expect(judgeStill(false, frames(300))).toBe(true);
  });

  it("stays animated through a few long frames, such as a busy moment at load", () => {
    expect(judgeStill(false, [...frames(FRAME_MS, 1), ...frames(400, JUDGE_FRAMES - 1)])).toBe(false);
    expect(judgeStill(false, frames(FRAME_MS))).toBe(false);
  });

  it("goes back to the full animation once frames are fast again", () => {
    expect(judgeStill(true, frames(FRAME_MS))).toBe(false);
    expect(judgeStill(true, [...frames(300, 1), ...frames(FRAME_MS, JUDGE_FRAMES - 1)])).toBe(true);
  });

  it("judges only the latest frames", () => {
    expect(judgeStill(true, [...frames(300), ...frames(FRAME_MS)])).toBe(false);
    expect(judgeStill(false, [...frames(FRAME_MS), ...frames(300)])).toBe(true);
  });

  it("keeps either verdict for frames between fast and slow, so it does not flip back and forth", () => {
    expect(judgeStill(false, frames(70))).toBe(false);
    expect(judgeStill(true, frames(70))).toBe(true);
  });
});

describe("fadeBead", () => {
  /** The bead after each frame until it stops changing. */
  const fade = (shown: number, still: boolean, interval: number) => {
    const steps: number[] = [];
    for (let next = fadeBead(shown, still, interval); next !== shown; next = fadeBead(shown, still, interval)) steps.push((shown = next));
    return steps;
  };

  it("leaves a full bead alone on a renderer that never goes still", () => {
    expect(fadeBead(1, false, 0)).toBe(1);
    expect(fadeBead(1, false, FRAME_MS)).toBe(1);
    expect(fadeBead(1, false, 5000)).toBe(1);
  });

  it("takes BEAD_FADE_MS to appear and to leave, whatever the frame rate", () => {
    for (const interval of [1000 / 144, FRAME_MS, 50]) {
      expect(Math.abs(fade(0, false, interval).length * interval - BEAD_FADE_MS)).toBeLessThanOrEqual(interval);
      expect(Math.abs(fade(1, true, interval).length * interval - BEAD_FADE_MS)).toBeLessThanOrEqual(interval);
    }
    expect(fade(0, false, FRAME_MS).at(-1)).toBe(1);
    expect(fade(1, true, FRAME_MS).at(-1)).toBe(0);
  });

  it("never skips the fade in one long frame", () => {
    expect(fadeBead(0, false, 5000)).toBeLessThan(0.5);
    expect(fadeBead(1, true, 5000)).toBeGreaterThan(0.5);
  });
});

describe("frameEase", () => {
  it("keeps the per-frame ease at 60 fps", () => {
    expect(frameEase(0.09, FRAME_MS)).toBeCloseTo(0.09);
  });

  it("covers the same share of the distance per second at any frame rate", () => {
    // One 100ms frame must close as much of the gap as six 16.7ms frames do.
    const atSixty = 1 - (1 - 0.09) ** 6;
    expect(frameEase(0.09, FRAME_MS * 6)).toBeCloseTo(atSixty);
    // Two frames at 120 fps close what one frame at 60 fps does.
    const half = frameEase(0.09, FRAME_MS / 2);
    expect(1 - (1 - half) ** 2).toBeCloseTo(0.09);
  });

  it("does not leap after a long pause, such as a background tab", () => {
    expect(frameEase(0.09, 5000)).toBeCloseTo(frameEase(0.09, 100));
  });

  it("stays instant for reduced motion", () => {
    expect(frameEase(1, 3)).toBe(1);
    expect(frameEase(1, 300)).toBe(1);
  });
});

describe("renderScale", () => {
  it("draws at full scale when a full frame fits the budget", () => {
    expect(renderScale(8)).toEqual({ quality: 1, still: false });
  });

  it("lowers the scale so a frame fits the budget", () => {
    const { quality, still } = renderScale(24);
    expect(still).toBe(false);
    expect(quality).toBeGreaterThanOrEqual(MIN_QUALITY);
    expect(quality).toBeLessThan(1);
  });

  it("goes still when even the lowest scale is far over budget, as a software renderer is", () => {
    expect(renderScale(400)).toEqual({ quality: MIN_QUALITY, still: true });
  });
});

describe("followScroll", () => {
  it("eases toward the page scroll when the step is small", () => {
    expect(followScroll(0, 100, 0.09, 55)).toBeCloseTo(9);
    expect(followScroll(100, 0, 0.09, 55)).toBeCloseTo(91);
  });

  it("caps the step after a long jump, in both directions", () => {
    expect(followScroll(0, 4300, 0.09, 55)).toBe(55);
    expect(followScroll(4300, 0, 0.09, 55)).toBe(4245);
  });

  it("glides the whole way at no more than the cap per frame, then settles", () => {
    let position = 0;
    let frames = 0;
    while (Math.abs(4300 - position) > 0.4 && frames < 1000) {
      const next = followScroll(position, 4300, 0.09, 55);
      expect(next - position).toBeLessThanOrEqual(55);
      expect(next).toBeGreaterThan(position);
      position = next;
      frames++;
    }
    expect(frames).toBeLessThan(1000);
  });

  it("travels at most twice the cap in a slow frame, however many 60 fps frames it stands for", () => {
    const slow = 100;
    const step = followScroll(0, 4300, frameEase(0.09, frameElapsed(slow)), 55 * travelFrames(slow));
    expect(step).toBe(55 * 2);
  });

  it("jumps at once without a cap, as reduced motion does", () => {
    expect(followScroll(0, 4300, 1, Infinity)).toBe(4300);
  });
});

describe("horizonDrift", () => {
  it("keeps v2's range inside a segment", () => {
    expect(horizonDrift(0, 0)).toBeCloseTo(-0.7);
    expect(horizonDrift(0, 0.5)).toBeCloseTo(0);
    expect(horizonDrift(0, 1)).toBeCloseTo(0.7);
  });

  it("is continuous where the viewport passes a scene center", () => {
    for (let segment = 0; segment < 4; segment++) {
      expect(horizonDrift(segment + 1, 0), `segment ${segment} to ${segment + 1}`).toBeCloseTo(horizonDrift(segment, 1));
    }
  });

  it("never steps more than the eased progress does", () => {
    // Walking the whole page in small steps, the drift may only change by as much as the progress moved.
    let previous = horizonDrift(0, 0);
    for (let t = 0.001; t <= 4; t += 0.001) {
      const segment = Math.min(3, Math.floor(t));
      const drift = horizonDrift(segment, t - segment);
      expect(Math.abs(drift - previous)).toBeLessThan(0.01);
      previous = drift;
    }
  });
});
