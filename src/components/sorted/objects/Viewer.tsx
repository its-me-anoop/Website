"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import type { ServiceSlug } from "@/lib/marketing/services";
import type { mount } from "./stage";

export const objects = [
  "Desktop",
  "Pocket console",
  "Camera",
  "Stereo",
  "Telephone",
];
export const serviceObjects: Record<ServiceSlug, number> = {
  websites: 0,
  apps: 1,
  "it-support": 4,
  "social-media": 2,
  seo: 3,
};

export function Viewer({
  index,
  priority = false,
  paused = false,
}: {
  index: number;
  priority?: boolean;
  paused?: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const stage = useRef<ReturnType<typeof mount> | null>(null);
  const [live, setLive] = useState(false);
  const latest = useRef(index);
  useEffect(() => {
    latest.current = index;
    stage.current?.show(index);
  }, [index]);
  useEffect(() => {
    const el = canvas.current!;
    if (!window.WebGL2RenderingContext) return;
    let active = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        import("./stage")
          .then(({ mount }) => {
            if (
              !active ||
              !el.getContext("webgl2", {
                alpha: true,
                antialias: true,
                powerPreference: "low-power",
              })
            )
              return;
            stage.current = mount(el, latest.current);
            setLive(true);
          })
          .catch(() => setLive(false));
      },
      { rootMargin: "300px" },
    );
    const lost = () => {
      setLive(false);
      el.removeAttribute("data-ready");
    };
    const restored = () => {
      if (stage.current) setLive(true);
    };
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", restored);
    observer.observe(el);
    return () => {
      active = false;
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", restored);
      observer.disconnect();
      stage.current?.destroy();
      stage.current = null;
    };
  }, []);
  return (
    <div
      className="object-view"
      data-live={live}
      data-scene
      aria-hidden={!live}
    >
      <Image
        className="object-poster"
        src={`/objects/${index}.webp`}
        alt=""
        fill
        unoptimized
        preload={priority}
      />
      <canvas
        ref={canvas}
        tabIndex={live ? 0 : -1}
        role="button"
        data-paused={paused}
        aria-label={`${objects[index]}. Drag or use left and right arrows to rotate, Home to reset, press to change the screen.`}
        onKeyDown={(event) => {
          if (
            ["Enter", " ", "ArrowLeft", "ArrowRight", "Home"].includes(
              event.key,
            )
          ) {
            event.preventDefault();
            stage.current?.key(event.key);
          }
        }}
      />
    </div>
  );
}
