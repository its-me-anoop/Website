"use client";

import { useEffect, useRef } from "react";
import { useFinePointer, useMotionAllowed } from "../sorted/effects/hooks";

const REACH = 260;

/**
 * Letters that open like wings as the pointer passes. The words are
 * hidden from assistive technology here, so whatever holds them must
 * carry the text as its label.
 */
export function FlutterText({ children, rest = 92, open = 150 }: { children: string; rest?: number; open?: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const enabled = [useFinePointer(), useMotionAllowed()].every(Boolean);

  useEffect(() => {
    const el = root.current;
    if (!el || !enabled) return;
    const letters = Array.from(el.children) as HTMLElement[];
    const widths = letters.map(() => rest);
    let pointer = { x: -9999, y: -9999 };
    let handle = 0;
    const tick = () => {
      handle = 0;
      // Read every position first, then write, so the page is laid out once per frame.
      const goals = letters.map((letter) => {
        const box = letter.getBoundingClientRect();
        const far = Math.hypot(pointer.x - (box.left + box.width / 2), pointer.y - (box.top + box.height / 2));
        return rest + (open - rest) * Math.max(0, 1 - far / REACH) ** 1.5;
      });
      let moving = false;
      goals.forEach((goal, i) => {
        const next = widths[i] + (goal - widths[i]) * 0.16;
        if (Math.abs(next - widths[i]) < 0.05) return;
        moving = true;
        widths[i] = next;
        letters[i].style.fontStretch = `${next.toFixed(1)}%`;
      });
      if (moving) handle = requestAnimationFrame(tick);
    };
    const move = (e: PointerEvent) => {
      pointer = { x: e.clientX, y: e.clientY };
      if (!handle) handle = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      cancelAnimationFrame(handle);
      letters.forEach((letter) => letter.style.removeProperty("font-stretch"));
    };
  }, [enabled, rest, open]);

  return (
    <span ref={root} aria-hidden="true" style={{ fontStretch: `${rest}%` }}>
      {Array.from(children, (letter, i) => (
        <span key={i} className="flutter-letter">
          {letter === " " ? "\u00a0" : letter}
        </span>
      ))}
    </span>
  );
}
