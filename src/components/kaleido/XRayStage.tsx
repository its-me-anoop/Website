"use client";

import { useState } from "react";
import type { XRayControls } from "./scenes/xray";
import { StageCanvas } from "./StageCanvas";

const loadXRay = () => import("./scenes/xray").then((m) => m.createXRay);

/** The exploded web page. Reports the sheet under the pointer, and lifts the one it is told to. */
export function XRayStage({ active, onHover, className }: { active?: number | null; onHover?: (index: number | null) => void; className?: string }) {
  const [own, setOwn] = useState<number | null>(null);
  const controls: XRayControls = { active: active === undefined ? own : active, hover: onHover ?? setOwn };
  return <StageCanvas load={loadXRay} controls={controls} className={className} />;
}
