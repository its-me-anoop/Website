import { bladeOutline, type Point } from "./blades";
import { halton, seeded } from "./random";

/**
 * The shapes the flock can hold, described as a handful of areas. Each
 * area knows its size and how to place a point inside itself, so a new
 * formation is a new entry in FORMATIONS and nothing else changes.
 */
interface Area {
  readonly size: number;
  place(u: number, v: number, next: () => number): Point;
}

const polygonArea = (points: readonly Point[]) =>
  Math.abs(points.reduce((sum, [x, y], i) => {
    const [nx, ny] = points[(i + 1) % points.length];
    return sum + x * ny - nx * y;
  }, 0)) / 2;

export function insidePolygon([x, y]: Point, points: readonly Point[]): boolean {
  let inside = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const [xi, yi] = points[i];
    const [xj, yj] = points[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** A filled outline. */
function fill(points: readonly Point[]): Area {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  return {
    size: polygonArea(points),
    place(u, v, next) {
      let point: Point = [x0 + u * (x1 - x0), y0 + v * (y1 - y0)];
      for (let tries = 0; tries < 60 && !insidePolygon(point, points); tries++) {
        point = [x0 + next() * (x1 - x0), y0 + next() * (y1 - y0)];
      }
      return point;
    },
  };
}

/** A line of the given width through the points. */
function stroke(points: readonly Point[], width = 0.09, closed = false): Area {
  const path = closed ? [...points, points[0]] : points;
  const lengths = path.slice(1).map(([x, y], i) => Math.hypot(x - path[i][0], y - path[i][1]));
  const total = lengths.reduce((a, b) => a + b, 0);
  return {
    size: total * width,
    place(u, v) {
      let along = u * total;
      let i = 0;
      while (i < lengths.length - 1 && along > lengths[i]) along -= lengths[i++];
      const [ax, ay] = path[i];
      const [bx, by] = path[i + 1];
      const t = lengths[i] ? along / lengths[i] : 0;
      const [nx, ny] = lengths[i] ? [(ay - by) / lengths[i], (bx - ax) / lengths[i]] : [0, 0];
      const off = (v - 0.5) * width;
      return [ax + (bx - ax) * t + nx * off, ay + (by - ay) * t + ny * off];
    },
  };
}

const arc = (cx: number, cy: number, r: number, from = 0, to = Math.PI * 2, steps = 40): Point[] =>
  Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
const disc = (cx: number, cy: number, r: number) => fill(arc(cx, cy, r, 0, Math.PI * 2, 24).slice(0, -1));
const ring = (cx: number, cy: number, r: number, width = 0.09) => stroke(arc(cx, cy, r), width);
const box = (x0: number, y0: number, x1: number, y1: number): Point[] => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const block = (x0: number, y0: number, x1: number, y1: number) => fill(box(x0, y0, x1, y1));
const rounded = (x0: number, y0: number, x1: number, y1: number, r: number): Point[] => {
  const q = Math.PI / 2;
  return [
    ...arc(x1 - r, y1 - r, r, 0, q, 6),
    ...arc(x0 + r, y1 - r, r, q, 2 * q, 6),
    ...arc(x0 + r, y0 + r, r, 2 * q, 3 * q, 6),
    ...arc(x1 - r, y0 + r, r, 3 * q, 4 * q, 6),
  ];
};
const heart = (cx: number, cy: number, s: number): Point[] =>
  Array.from({ length: 36 }, (_, i) => {
    const t = (i / 36) * Math.PI * 2;
    return [
      cx + (s * 16 * Math.sin(t) ** 3) / 17,
      cy + (s * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))) / 17,
    ];
  });

/** A loose cloud, wider than any shape: the flock before it is sorted. */
const cloud: Area = {
  size: 1,
  place: (u, v) => [(u * 2 - 1) * 1.45, (v * 2 - 1) * 1.3],
};

export const FORMATIONS = {
  cloud: [cloud],
  butterfly: ([0, 1, 2] as const).flatMap((i) => [fill(bladeOutline(i, -1)), fill(bladeOutline(i, 1))]),
  browser: [
    stroke(rounded(-1, -0.72, 1, 0.72, 0.1), 0.07, true),
    stroke([[-0.97, 0.44], [0.97, 0.44]], 0.06),
    disc(-0.84, 0.58, 0.05), disc(-0.68, 0.58, 0.05), disc(-0.52, 0.58, 0.05),
    block(-0.8, 0.1, -0.1, 0.27),
    block(-0.8, -0.1, -0.25, -0.02),
    block(-0.8, -0.27, -0.35, -0.19),
    block(-0.8, -0.55, -0.42, -0.4),
    fill(rounded(0.12, -0.55, 0.8, 0.27, 0.12)),
  ],
  phone: [
    stroke(rounded(-0.5, -1, 0.5, 1, 0.17), 0.08, true),
    block(-0.14, 0.8, 0.14, 0.87),
    ...[-0.24, 0.02, 0.28].flatMap((_, row) =>
      [-0.27, 0, 0.27].map((x) => fill(rounded(x - 0.1, 0.44 - row * 0.34, x + 0.1, 0.64 - row * 0.34, 0.05)))
    ),
    fill(rounded(-0.38, -0.86, 0.38, -0.6, 0.1)),
  ],
  shield: [
    stroke([[0, 1], [0.42, 0.8], [0.82, 0.74], [0.82, 0.05], [0.68, -0.4], [0.38, -0.75], [0, -1], [-0.38, -0.75], [-0.68, -0.4], [-0.82, 0.05], [-0.82, 0.74], [-0.42, 0.8]], 0.12, true),
    stroke([[-0.4, 0.02], [-0.1, -0.3], [0.44, 0.38]], 0.19),
  ],
  speech: [
    stroke([...rounded(-1, -0.5, 1, 0.85, 0.3), [1, -0.2]], 0.1),
    stroke([[-0.7, -0.5], [-0.74, -0.96], [-0.24, -0.52]], 0.1),
    fill(heart(0, 0.2, 0.42)),
  ],
  lens: [
    ring(-0.22, 0.24, 0.68, 0.14),
    stroke([[0.3, -0.28], [0.9, -0.9]], 0.26),
    fill([...arc(-0.22, 0.36, 0.26, -0.35, Math.PI + 0.35, 18), [-0.22, -0.14]]),
  ],
  cross: [
    fill([[-0.3, 0.9], [0.3, 0.9], [0.3, 0.3], [0.9, 0.3], [0.9, -0.3], [0.3, -0.3], [0.3, -0.9], [-0.3, -0.9], [-0.3, -0.3], [-0.9, -0.3], [-0.9, 0.3], [-0.3, 0.3]]),
  ],
  house: [
    stroke([[-1, 0.12], [0, 0.95], [1, 0.12]], 0.16),
    stroke([[-0.72, 0.2], [-0.72, -0.85], [0.72, -0.85], [0.72, 0.2]], 0.1),
    fill(heart(0, -0.18, 0.38)),
  ],
  tag: [
    stroke([[-0.95, 0.1], [-0.2, 0.85], [0.8, 0.85], [0.8, -0.15], [0.05, -0.9]], 0.12, true),
    ring(0.42, 0.47, 0.13, 0.08),
    stroke([[-0.42, 0.06], [0.08, -0.44]], 0.12),
    stroke([[-0.2, 0.28], [0.3, -0.22]], 0.12),
  ],
  person: [
    ring(0, 0, 0.94, 0.11),
    disc(0, 0.5, 0.13),
    stroke([[-0.5, 0.22], [0, 0.12], [0.5, 0.22]], 0.13),
    stroke([[0, 0.16], [0, -0.16]], 0.24),
    stroke([[-0.3, -0.66], [0, -0.12], [0.3, -0.66]], 0.13),
  ],
  arrow: [stroke([[-0.95, 0], [0.8, 0]], 0.24), stroke([[0.2, 0.68], [0.88, 0], [0.2, -0.68]], 0.24)],
  question: [
    stroke([...arc(0, 0.42, 0.46, Math.PI * 0.95, -Math.PI * 0.3, 24), [0, -0.12], [0, -0.42]], 0.2),
    disc(0, -0.78, 0.14),
  ],
} as const satisfies Record<string, readonly Area[]>;

export type FormationName = keyof typeof FORMATIONS;

/** `count` points in the shape, as x, y, z, spare: one row of the flock's position texture. */
export function sampleFormation(name: FormationName, count: number, seed = 7): Float32Array {
  const areas: readonly Area[] = FORMATIONS[name];
  const next = seeded(seed);
  const total = areas.reduce((sum, a) => sum + a.size, 0);
  const out = new Float32Array(count * 4);
  const depth = name === "cloud" ? 1.1 : 0.07;
  let area = 0;
  let filled = 0;
  let upTo = (areas[0].size / total) * count;
  for (let i = 0; i < count; i++) {
    while (i >= upTo && area < areas.length - 1) {
      area += 1;
      filled = 0;
      upTo += (areas[area].size / total) * count;
    }
    filled += 1;
    const [x, y] = areas[area].place(halton(filled, 2), halton(filled, 3), next);
    out[i * 4] = x;
    out[i * 4 + 1] = y;
    out[i * 4 + 2] = (next() - 0.5) * 2 * depth;
  }
  return shuffleRows(out, count, next);
}

/** Neighbours in one shape should not travel together to the next, so each row is shuffled. */
function shuffleRows(rows: Float32Array, count: number, next: () => number): Float32Array {
  for (let i = count - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    for (let k = 0; k < 4; k++) {
      const held = rows[i * 4 + k];
      rows[i * 4 + k] = rows[j * 4 + k];
      rows[j * 4 + k] = held;
    }
  }
  return rows;
}
