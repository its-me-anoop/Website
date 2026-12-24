import { bladeOutline } from "./engine/blades";

const paths = ([0, 1, 2] as const).flatMap((i) =>
  ([-1, 1] as const).map((side) => `M${bladeOutline(i, side, 8).map(([x, y]) => `${(x * 100).toFixed(1)} ${(-y * 100).toFixed(1)}`).join("L")}Z`)
);

/** The mark as flat blades: what a stage shows until, or instead of, its 3D scene. */
export function MarkOutline({ colour = "#ff8a1d" }: { colour?: string }) {
  return (
    <svg viewBox="-104 -80 208 160" aria-hidden="true" fill={colour}>
      {paths.map((d) => <path key={d} d={d} />)}
    </svg>
  );
}
