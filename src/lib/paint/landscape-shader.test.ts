import { describe, expect, it } from "vitest";
import { BROAD, CELLS_FS, COLORS_FS, FINE, LANDSCAPE_FS, strokeGrid } from "./landscape-shader";

/** The bead's radius, uBead in PaintBackground: its lens looks up strokes up to this far past the screen edge. */
const BEAD = 0.105;

describe("strokeGrid", () => {
  for (const aspect of [0.46, 1, 1.78, 2.4]) {
    it(`holds every stroke a ${aspect} canvas can show, neighbors and bead lens included`, () => {
      const grid = strokeGrid(aspect);
      // Furthest cell a lookup can land in, plus the neighbor whose stroke can reach into it.
      const reach = (extent: number, size: number) => Math.floor((extent + BEAD) / size) + 1;
      expect(grid.fineX).toBeGreaterThanOrEqual(reach(aspect / 2, FINE) + 1);
      expect(grid.fineY).toBeGreaterThanOrEqual(reach(0.5, FINE) + 1);
      expect(grid.broadX).toBeGreaterThanOrEqual(reach(aspect / 2, BROAD) + 1);
      expect(grid.broadY).toBeGreaterThanOrEqual(reach(0.5, BROAD) + 1);
    });
  }

  it("stacks broad cells above fine ones in a texture wide enough for both", () => {
    const grid = strokeGrid(1.78);
    expect(grid.width).toBe(2 * grid.fineX);
    expect(2 * grid.broadX).toBeLessThanOrEqual(grid.width);
    expect(grid.height).toBe(2 * grid.fineY + 2 * grid.broadY);
  });

  it("stays small enough to shade every frame", () => {
    const grid = strokeGrid(2.4);
    expect(grid.width * grid.height).toBeLessThan(20_000);
  });
});

describe("landscape shaders", () => {
  it("compile the seed in, since an NVIDIA driver hashed a seed uniform two different ways", () => {
    for (const source of [CELLS_FS, COLORS_FS, LANDSCAPE_FS]) {
      expect(source).toContain("const float SEED=3.1;");
      expect(source).not.toMatch(/uniform[^;]*seed/i);
    }
  });
});
