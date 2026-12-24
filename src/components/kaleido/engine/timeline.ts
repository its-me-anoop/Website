/** Scroll arithmetic for the sticky flight: pure, so it can be tested without a page. */

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

export type Leg = { from: number; to: number; mix: number };

/**
 * Where the flock is between chapters. `position` counts chapters
 * (1.5 is halfway from the second to the third). Each shape holds for
 * `hold` of a chapter either side of its centre, so it can be read
 * before it breaks up again.
 */
export function legAt(position: number, chapters: number, hold = 0.24): Leg {
  const at = clamp(position, 0, chapters - 1);
  const from = Math.min(Math.floor(at), chapters - 1);
  const to = Math.min(from + 1, chapters - 1);
  if (from === to) return { from, to, mix: 0 };
  return { from, to, mix: clamp((at - from - hold) / (1 - 2 * hold)) };
}

/** How many chapters have passed the top of the window. */
export function chapterPosition(offsets: readonly number[], scroll: number): number {
  if (offsets.length < 2 || scroll <= offsets[0]) return 0;
  for (let i = 1; i < offsets.length; i++) {
    if (scroll < offsets[i]) return i - 1 + (scroll - offsets[i - 1]) / (offsets[i] - offsets[i - 1]);
  }
  return offsets.length - 1;
}

const channels = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

export function mixHex(a: string, b: string, t: number): string {
  const [x, y] = [channels(a), channels(b)];
  return `#${x.map((c, i) => Math.round(c + (y[i] - c) * clamp(t)).toString(16).padStart(2, "0")).join("")}`;
}
