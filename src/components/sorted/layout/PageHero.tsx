"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { FormationName } from "@/components/kaleido/engine/formations";
import { Flock } from "@/components/kaleido/Flock";
import type { PaletteName } from "@/components/kaleido/palettes";
import { Container, Display, Eyebrow } from "../ui/primitives";

/** The butterflies that show against each ground. */
const paletteFor: Record<string, PaletteName> = {
  "tone-sun": "brimstone",
  "tone-sky": "holly",
  "tone-cobalt": "holly",
  "tone-flame": "orangeTip",
  "tone-jade": "hairstreak",
  "tone-pink": "hawkmoth",
  "tone-ochre": "emperor",
  "tone-white": "white",
  "tone-chalk": "white",
  "tone-navy": "night",
};

/**
 * The opening of an inner page: the words on the left, and on the right
 * either `art` or the flock holding a shape that says what the page is about.
 */
export function PageHero({
  eyebrow,
  title,
  copy,
  children,
  size = "xl",
  tone = "tone-sun",
  flock = "butterfly",
  art,
  after,
}: {
  eyebrow: string;
  title: ReactNode;
  copy?: ReactNode;
  children?: ReactNode;
  size?: "hero" | "xl" | "lg";
  /** A `tone-*` class. */
  tone?: string;
  /** The shape the butterflies take; ignored when there is `art`. */
  flock?: FormationName;
  art?: ReactNode;
  /** Full-width content under the opening block (e.g. a screenshot). */
  after?: ReactNode;
}) {
  return (
    <section id="top" className={cn(tone, "page-hero")}>
      {art ? null : <Flock formation={flock} palette={paletteFor[tone] ?? "brimstone"} />}
      <Container>
        <div className="page-hero-grid" data-art>
          <div className="min-w-0">
            <Eyebrow className="s-rise">{eyebrow}</Eyebrow>
            <Display as="h1" size={size} split delay={60} className="mt-5 max-w-[14ch]">
              {title}
            </Display>
            {copy ? (
              <div className="s-rise mt-7 max-w-[580px] text-[18px] leading-[1.5] text-s-ink-soft sm:text-[20px]" style={{ ["--d" as string]: "260ms" }}>
                {copy}
              </div>
            ) : null}
            {children ? (
              <div className="s-rise mt-9 flex w-full flex-col items-start" style={{ ["--d" as string]: "340ms" }}>
                {children}
              </div>
            ) : null}
          </div>
          {art ? <div className="mx-auto w-full max-w-[560px]">{art}</div> : null}
        </div>
      </Container>
      {after}
    </section>
  );
}
