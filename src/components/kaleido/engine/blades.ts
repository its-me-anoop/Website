/**
 * The Flutterly mark as geometry. Three blades make a wing and two wings
 * make the butterfly; everything three-dimensional on the site is cut
 * from these outlines, so the logo and the scenes can never drift apart.
 *
 * Coordinates are traced on the 900 px artboard of public/logo-icon.png,
 * for the left wing. `normalise` centres them and turns y upwards.
 */
export type Point = readonly [number, number];
type Curve = readonly [Point, Point, Point];
export type Blade = { readonly start: Point; readonly curves: readonly Curve[] };

export const BLADES: readonly [upper: Blade, middle: Blade, tail: Blade] = [
  {
    start: [124, 203],
    curves: [
      [[300, 262], [448, 372], [441, 540]],
      [[404, 444], [306, 380], [208, 340]],
      [[146, 314], [114, 262], [124, 203]],
    ],
  },
  {
    start: [146, 342],
    curves: [
      [[318, 398], [470, 498], [422, 631]],
      [[384, 554], [306, 502], [218, 473]],
      [[160, 452], [134, 402], [146, 342]],
    ],
  },
  {
    start: [335, 565],
    curves: [
      [[372, 582], [402, 612], [415, 643]],
      [[396, 668], [374, 688], [350, 697]],
      [[362, 652], [358, 606], [335, 565]],
    ],
  },
];

const CENTRE: Point = [451, 450];
const HALF = 330;

/** Artboard to a box of about -1..1, y up. */
export function normalise([x, y]: Point): Point {
  return [(x - CENTRE[0]) / HALF, (CENTRE[1] - y) / HALF];
}

const mirrored = ([x, y]: Point): Point => [-x, y];

/** One blade's outline as a closed polygon, on the left (-1) or right (1). */
export function bladeOutline(index: 0 | 1 | 2, side: -1 | 1, segments = 10): Point[] {
  const blade = BLADES[index];
  const out: Point[] = [];
  let from = blade.start;
  for (const [c1, c2, to] of blade.curves) {
    for (let i = 0; i < segments; i++) {
      const t = i / segments;
      const u = 1 - t;
      const at = (k: 0 | 1) => u * u * u * from[k] + 3 * u * u * t * c1[k] + 3 * u * t * t * c2[k] + t * t * t * to[k];
      const point = normalise([at(0), at(1)]);
      out.push(side === 1 ? mirrored(point) : point);
    }
    from = to;
  }
  return out;
}
