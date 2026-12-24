"use client";

import type { FormationName } from "./engine/formations";
import type { SwarmControls } from "./scenes/swarm";
import { palettes, type PaletteName } from "./palettes";
import { StageCanvas } from "./StageCanvas";

const loadSwarm = () => import("./scenes/swarm").then((m) => m.createSwarm);
const settled = { from: 0, to: 0, mix: 0 } as const;
const leg = () => settled;

/** The flock holding one shape, for the opening of an inner page. */
export function Flock({ formation, palette }: { formation: FormationName; palette: PaletteName }) {
  const colours = palettes[palette];
  const controls: SwarmControls = {
    poses: [{ formation, palette: colours, x: 0.55, y: -0.04, scale: 0.8 }],
    compactPoses: [{ formation, palette: colours, x: 0, y: 0, scale: 0.84 }],
    leg,
  };
  return <StageCanvas load={loadSwarm} controls={controls} />;
}
