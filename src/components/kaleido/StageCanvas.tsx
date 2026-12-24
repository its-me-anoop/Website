"use client";

import { useEffect, useRef, useState, type ReactNode, type RefObject } from "react";
import { cn } from "@/lib/utils";
import { useMotionAllowed } from "../sorted/effects/hooks";
import type { SceneFactory } from "./engine/types";

export type StageHandle = { invalidate(): void };

/**
 * A 3D scene in the page. three.js and the scene are fetched only when
 * the element comes near the window, and only if the browser can draw
 * them. Until then, or without WebGL or JavaScript, `fallback` shows.
 * The scene is always decoration: everything it says is also in the page.
 */
export function StageCanvas<C extends object>({
  load,
  controls,
  fallback,
  className,
  handle,
  pointerTarget,
}: {
  /** Fetches the scene; keep it outside the component so it is stable. */
  load: () => Promise<SceneFactory<C>>;
  /** What the page wants shown. The scene reads the latest values each frame. */
  controls: C;
  fallback?: ReactNode;
  className?: string;
  handle?: RefObject<StageHandle | null>;
  /** Listen for the pointer on a larger element than the canvas. */
  pointerTarget?: RefObject<HTMLElement | null>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const motion = useMotionAllowed();
  const live = useRef<C>(controls);
  const running = useRef<StageHandle | null>(null);

  /* One object the scene keeps hold of, refreshed whenever the page renders. */
  useEffect(() => {
    live.current = Object.assign(live.current, controls);
    running.current?.invalidate();
  });

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let stage: { invalidate(): void; dispose(): void } | undefined;
    let gone = false;
    const near = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        const { Stage, canDraw3D } = await import("./engine/stage");
        if (gone || !canDraw3D()) return;
        const factory = await load();
        if (gone) return;
        stage = new Stage(el, factory, live.current, {
          still: !motion,
          onReady: () => setReady(true),
          pointerTarget: pointerTarget?.current ?? undefined,
        });
        running.current = stage;
        if (handle) handle.current = stage;
      },
      { rootMargin: "300px 0px" }
    );
    near.observe(el);
    return () => {
      gone = true;
      near.disconnect();
      stage?.dispose();
      running.current = null;
      if (handle) handle.current = null;
      setReady(false);
    };
  }, [load, handle, pointerTarget, motion]);

  return (
    <div ref={host} aria-hidden="true" data-scene data-ready={ready || undefined} className={cn("stage", className)}>
      {fallback ? <div className="stage-fallback">{fallback}</div> : null}
    </div>
  );
}
