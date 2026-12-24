"use client";

import { useState } from "react";
import { rebrandProcess } from "@/lib/marketing/content";
import { StageCanvas } from "../StageCanvas";
import type { MorphControls } from "../scenes/morph";

const loadMorph = () => import("../scenes/morph").then((m) => m.createMorph);
const stages = ["Egg", "Caterpillar", "Chrysalis", "Butterfly"] as const;

/** The four steps of a project as the four stages of a butterfly, on a slider you can drag. */
export function Process() {
  const [stage, setStage] = useState(0);
  const near = Math.round(stage);
  const controls: MorphControls = { stage };
  return (
    <section id="process" aria-labelledby="process-title" className="process tone-jade">
      <div className="wrap">
        <h2 id="process-title" className="s-display section-title max-w-[11em]">From first call to launch, and long after.</h2>
        <StageCanvas load={loadMorph} controls={controls} />
        <label className="grow">
          <span>Drag to grow it</span>
          <input
            type="range" min={0} max={3} step={0.01} value={stage}
            aria-valuetext={`${rebrandProcess[near][0]}: ${stages[near]}`}
            onChange={(e) => setStage(Number(e.target.value))}
            onKeyDown={(e) => {
              const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
              if (!step) return;
              e.preventDefault();
              setStage(Math.min(3, Math.max(0, near + step)));
            }}
          />
        </label>
        <ol>
          {rebrandProcess.map(([step, copy], i) => (
            <li key={step}>
              <h3>
                <button type="button" aria-pressed={near === i} aria-describedby={`step-${i}`} onClick={() => setStage(i)}>
                  <span aria-hidden className="stage-name">{stages[i]}</span>
                  <span className="s-display text-[clamp(1.7rem,2.7vw,2.7rem)]">{step}</span>
                  <span aria-hidden className="step-copy">{copy}</span>
                </button>
              </h3>
              <p id={`step-${i}`} className="sr-only">{copy}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
