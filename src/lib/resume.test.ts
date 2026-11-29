import { describe, expect, it } from "vitest";
import { formatMonth, formatPeriod, splitEmphasis } from "./resume";

describe("formatMonth", () => {
  it("formats both languages", () => {
    expect(formatMonth("2025-05", "en")).toBe("May 2025");
    expect(formatMonth("2025-05", "pt")).toBe("Mai 2025");
  });

  it("names the bad input instead of printing undefined", () => {
    expect(() => formatMonth("2025-13", "en")).toThrow('got "2025-13"');
    expect(() => formatMonth("2025", "en")).toThrow('got "2025"');
  });
});

describe("formatPeriod", () => {
  it("shows an open end as the current role", () => {
    expect(formatPeriod("2025-07", undefined, "en")).toBe("Jul 2025 – Present");
    expect(formatPeriod("2025-07", undefined, "pt")).toBe("Jul 2025 – Atual");
    expect(formatPeriod("2023-10", "2025-06", "pt")).toBe("Out 2023 – Jun 2025");
  });
});

describe("splitEmphasis", () => {
  it("marks text between double asterisks as strong", () => {
    expect(splitEmphasis("cut **60%** of it")).toEqual([
      { text: "cut ", strong: false },
      { text: "60%", strong: true },
      { text: " of it", strong: false },
    ]);
  });

  it("handles emphasis at the edges and plain text", () => {
    expect(splitEmphasis("**all**")).toEqual([{ text: "all", strong: true }]);
    expect(splitEmphasis("plain")).toEqual([{ text: "plain", strong: false }]);
  });
});
