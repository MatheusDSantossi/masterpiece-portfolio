import { describe, expect, it } from "vitest";
import { horizonDrift } from "./day";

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
