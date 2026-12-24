"use client";

import { useState, type CSSProperties } from "react";
import { auditChecks } from "@/lib/marketing/content";
import { AuditBar } from "../../sorted/ui/primitives";
import { XRayStage } from "../XRayStage";

const sheets = ["#ffe14d", "#ffae66", "#a3dcff", "#ffb8d6", "#a9e6a4", "#d2c6ff", "#ffffff"] as const;

/** The free audit: a page pulled apart into the seven areas it scores. The names and the sheets lift each other. */
export function Audit() {
  const [active, setActive] = useState<number | null>(null);
  const lift = (i: number) => setActive(i);
  return (
    <section id="audit" aria-labelledby="audit-title" className="audit tone-navy">
      <div className="wrap split">
        <div>
          <h2 id="audit-title" className="s-display section-title">See what needs sorting first.</h2>
          <p className="lede mt-7">Paste your website address for a free report. It takes the page apart and scores it in seven areas, in plain English.</p>
          <AuditBar className="mt-8" placeholder="yourbusiness.co.uk" hint="Instant and free. No sign-up needed." />
          <ul className="audit-areas" onPointerLeave={() => setActive(null)}>
            {auditChecks.map((check, i) => (
              <li key={check.title}>
                <button
                  type="button"
                  aria-describedby="audit-says"
                  data-on={active === i || undefined}
                  style={{ "--sheet": sheets[i] } as CSSProperties}
                  onPointerEnter={() => lift(i)}
                  onFocus={() => lift(i)}
                  onClick={() => lift(i)}
                >
                  {check.title}
                </button>
              </li>
            ))}
          </ul>
          <p id="audit-says" className="audit-says">{active === null ? "Point at an area, or at a sheet, to see what it covers." : auditChecks[active].copy}</p>
        </div>
        <XRayStage active={active} onHover={setActive} />
      </div>
    </section>
  );
}
