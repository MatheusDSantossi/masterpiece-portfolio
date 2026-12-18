import { describe, expect, it } from "vitest";
import { FRAME_MS, MIN_QUALITY, followScroll, frameEase, horizonDrift, renderScale } from "./day";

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
