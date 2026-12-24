"use client";

import { useEffect, useRef } from "react";
import { ArrowDown } from "lucide-react";
import Link from "next/link";
import { serviceHref, services } from "@/lib/marketing/services";
import { chapterPosition, legAt, mixHex, smooth, type Leg } from "../engine/timeline";
import { FlutterText } from "../FlutterText";
import { MarkOutline } from "../MarkOutline";
import { palettes, serviceLook } from "../palettes";
import type { Pose, SwarmControls } from "../scenes/swarm";
import { StageCanvas, type StageHandle } from "../StageCanvas";

const loadSwarm = () => import("../scenes/swarm").then((m) => m.createSwarm);

const looks = services.map((s) => ({ formation: serviceLook[s.slug].formation, palette: palettes[serviceLook[s.slug].palette] }));
const poses: readonly Pose[] = [
  { formation: "butterfly", palette: palettes.monarch, x: 0.5, y: -0.03, scale: 0.8 },
  ...looks.map((look) => ({ ...look, x: 0.5, y: -0.02, scale: 0.78 })),
];
/* On a phone the words sit below the flock, except at the very top, where they sit above it. */
const compactPoses: readonly Pose[] = [
  { formation: "butterfly", palette: palettes.monarch, x: 0, y: -0.62, scale: 0.78 },
  ...looks.map((look) => ({ ...look, x: 0, y: 0.42, scale: 0.66 })),
];
const grounds = [palettes.monarch.ground, ...looks.map((l) => l.palette.ground)];

/**
 * The opening and the five services, over one flock of butterflies. It
 * arrives scattered, gathers into the mark, and as the page scrolls
 * takes the shape of each service in turn while the ground changes
 * colour underneath. All the words are ordinary page content.
 */
export function Flight() {
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<StageHandle>(null);
  const leg = useRef<Leg>({ from: 0, to: 1, mix: 0 });

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const chapters = Array.from(el.querySelectorAll<HTMLElement>("[data-chapter]"));
    let handle = 0;
    const measure = () => {
      handle = 0;
      const top = el.getBoundingClientRect().top;
      const offsets = chapters.map((c) => c.getBoundingClientRect().top - top);
      leg.current = legAt(chapterPosition(offsets, -top), chapters.length);
      const { from, to, mix } = leg.current;
      el.style.setProperty("--ground", mixHex(grounds[from], grounds[to], smooth(mix)));
      stage.current?.invalidate();
    };
    const queue = () => {
      if (!handle) handle = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(handle);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);

  return (
    <div ref={root} className="flight">
      <div className="flight-air"><Sky leg={leg} stage={stage} root={root} /></div>
      <section id="top" data-chapter aria-labelledby="hero-title" className="hero relative">
        <div className="wrap">
          <h1 id="hero-title" aria-label="Your digital side, sorted." className="s-display">
            <span className="line"><FlutterText rest={82}>Your digital</FlutterText></span>
            <span className="line"><FlutterText rest={82}>side,</FlutterText></span>
            <span className="line"><FlutterText rest={128}>sorted.</FlutterText></span>
          </h1>
          <p className="hero-copy">
            Websites, apps, IT support, social media and SEO from one studio in Reading. One person to talk to, from first idea to ongoing care.
          </p>
          <div className="hero-actions">
            <a href="#contact" className="s-key h-14 px-7 text-[17.5px]">Start a project</a>
            <a href="#work" className="s-key s-key-plain h-14 px-7 text-[17.5px]">View work <ArrowDown aria-hidden size={18} /></a>
          </div>
          <p aria-hidden className="hero-hint">Go on, tap the butterfly.</p>
        </div>
      </section>

      <section id="services" aria-labelledby="services-title" className="relative">
        <div className="wrap">
          <h2 id="services-title" className="s-display services-title">Five things, done properly.</h2>
          <ol className="chapters">
            {services.map((service) => (
              <li key={service.slug} data-chapter className="chapter">
                <div className="chapter-body">
                  <h3 className="s-display">{service.name}</h3>
                  <p className="say">{service.summary}</p>
                  <ul>
                    {service.includes.map((item) => <li key={item.title}>{item.title}</li>)}
                  </ul>
                  <Link href={serviceHref(service.slug)} className="s-key h-13 px-6 text-[17px]">
                    More about {service.name === "Websites" || service.name === "Apps" ? service.name.toLowerCase() : service.name}
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </div>
  );
}

function Sky({ leg, stage, root }: { leg: React.RefObject<Leg>; stage: React.RefObject<StageHandle | null>; root: React.RefObject<HTMLDivElement | null> }) {
  const controls: SwarmControls = { poses, compactPoses, leg: () => leg.current };
  return (
    <StageCanvas
      load={loadSwarm}
      controls={controls}
      handle={stage}
      pointerTarget={root}
      className="flight-sky"
      fallback={<div className="grid h-full w-full place-items-center max-wide:items-end max-wide:pb-16 wide:pl-[46%]"><MarkOutline /></div>}
    />
  );
}
