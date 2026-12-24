import { describe, expect, it } from "vitest";
import { bladeOutline } from "./blades";
import { FORMATIONS, insidePolygon, sampleFormation, type FormationName } from "./formations";
import { chapterPosition, legAt, mixHex } from "./timeline";

const names = Object.keys(FORMATIONS) as FormationName[];

describe("the mark as geometry", () => {
  it("mirrors each blade across the body", () => {
    const left = bladeOutline(0, -1);
    const right = bladeOutline(0, 1);
    left.forEach(([x, y], i) => {
      expect(right[i][0]).toBeCloseTo(-x);
      expect(right[i][1]).toBeCloseTo(y);
      expect(x).toBeLessThan(0);
    });
  });
});

describe("formations", () => {
  it.each(names)("%s fills every place in the flock inside its box", (name) => {
    const points = sampleFormation(name, 400);
    expect(points).toHaveLength(1600);
    const limit = name === "cloud" ? 1.5 : 1.16;
    points.forEach((n) => {
      expect(Number.isFinite(n)).toBe(true);
      expect(Math.abs(n)).toBeLessThanOrEqual(limit);
    });
  });

  it("draws the same flock on every visit", () => {
    expect(sampleFormation("shield", 100)).toEqual(sampleFormation("shield", 100));
  });

  it("puts every butterfly of the mark on one of its six blades", () => {
    const outlines = ([0, 1, 2] as const).flatMap((i) => [bladeOutline(i, -1), bladeOutline(i, 1)]);
    const points = sampleFormation("butterfly", 600);
    let on = 0;
    for (let i = 0; i < 600; i++) {
      if (outlines.some((o) => insidePolygon([points[i * 4], points[i * 4 + 1]], o))) on += 1;
    }
    expect(on).toBeGreaterThan(590);
  });
});

describe("the scroll timeline", () => {
  it("holds each shape around its centre, then crosses fully to the next", () => {
    expect(legAt(1.1, 4)).toEqual({ from: 1, to: 2, mix: 0 });
    expect(legAt(1.5, 4).mix).toBeCloseTo(0.5);
    expect(legAt(1.9, 4).mix).toBe(1);
  });

  it("stays on the last shape past the end, and the first before the start", () => {
    expect(legAt(9, 4)).toEqual({ from: 3, to: 3, mix: 0 });
    expect(legAt(-2, 4)).toEqual({ from: 0, to: 1, mix: 0 });
  });

  it("measures chapters of different heights", () => {
    expect(chapterPosition([0, 100, 500], 300)).toBeCloseTo(1.5);
    expect(chapterPosition([0, 100, 500], 900)).toBe(2);
    expect(chapterPosition([50, 100], 0)).toBe(0);
  });

  it("blends the ground from one colour to the next", () => {
    expect(mixHex("#000000", "#ffffff", 0.5)).toBe("#808080");
    expect(mixHex("#ffe14d", "#9bdcff", 1)).toBe("#9bdcff");
  });
});
